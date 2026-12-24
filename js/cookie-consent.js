(function () {
  "use strict";

  const storageKey = "praxis-ft-consent";
  const consentVersion = 1;
  const consentLifetime = 180 * 24 * 60 * 60 * 1000;
  const emptyChoices = () => ({ maps: false });
  const dialog = document.getElementById("cookie-settings");
  const mapsInput = document.getElementById("cookie-maps");
  const status = document.getElementById("cookie-status");
  let choices = emptyChoices();
  let expiryTimer;
  let storageAvailable = true;
  let returnFocus;
  let translations = {};

  function readConsent() {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      const saved = JSON.parse(raw);
      if (
        saved && saved.version === consentVersion &&
        Number.isFinite(saved.savedAt) && saved.savedAt <= Date.now() &&
        Number.isFinite(saved.expiresAt) && saved.expiresAt > Date.now() &&
        saved.expiresAt <= saved.savedAt + consentLifetime &&
        saved.choices && typeof saved.choices.maps === "boolean"
      ) {
        // Keep existing Maps decisions; the former external-font choice is obsolete.
        return { ...saved, choices: { maps: saved.choices.maps } };
      }
      localStorage.removeItem(storageKey);
    } catch (error) {
      // Storage may be disabled, or an old preference may be malformed.
      // In either case, optional services remain blocked until a new choice.
      try { localStorage.removeItem(storageKey); } catch (ignored) { /* unavailable */ }
    }
    return null;
  }

  function updateStorageNotice() {
    document.querySelectorAll("[data-consent-storage-notice]").forEach((notice) => {
      notice.hidden = storageAvailable;
    });
  }

  function applyChoices(nextChoices) {
    choices = { maps: nextChoices.maps === true };
    document.querySelectorAll("[data-consent-service]").forEach((resource) => {
      const allowed = choices[resource.dataset.consentService] === true;
      const attribute = resource.tagName === "LINK" ? "href" : "src";
      const source = resource.dataset.consentSrc;
      if (allowed && source) {
        if (resource.getAttribute(attribute) !== source) resource.setAttribute(attribute, source);
      } else {
        // Removing the iframe source unloads a previously accepted map, too.
        resource.removeAttribute(attribute);
      }
      if (resource.tagName === "IFRAME") resource.hidden = !allowed;
    });
    document.querySelectorAll("[data-consent-map-placeholder]").forEach((placeholder) => {
      placeholder.hidden = choices.maps;
    });
    document.getElementById("map-consent-revoke").hidden = !choices.maps;
  }

  function scheduleExpiry(saved) {
    clearTimeout(expiryTimer);
    if (!saved) return;
    // Browser timers have a signed 32-bit limit. Recheck long-lived choices in steps.
    expiryTimer = setTimeout(syncStoredConsent, Math.min(saved.expiresAt - Date.now(), 2147483647));
  }

  function syncStoredConsent() {
    const saved = readConsent();
    applyChoices(saved ? saved.choices : emptyChoices());
    scheduleExpiry(saved);
    if (dialog.open) {
      mapsInput.checked = choices.maps;
    }
  }

  function openSettings() {
    if (dialog.open) return;
    returnFocus = document.activeElement;
    mapsInput.checked = choices.maps;
    updateStorageNotice();
    dialog.showModal();
  }

  function saveConsent(nextChoices) {
    const active = document.activeElement;
    const now = Date.now();
    const saved = {
      version: consentVersion,
      savedAt: now,
      expiresAt: now + consentLifetime,
      choices: { maps: nextChoices.maps === true }
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
      storageAvailable = true;
    } catch (error) {
      // A visitor can still choose services for this page when storage is blocked.
      storageAvailable = false;
    }
    updateStorageNotice();
    applyChoices(saved.choices);
    scheduleExpiry(saved);
    status.textContent = translations[storageAvailable ? "cookie_saved" : "cookie_storage_notice"] ||
      (storageAvailable ? "Ihre Auswahl wurde gespeichert." : "Ihre Auswahl gilt nur für diesen Seitenaufruf, da Ihr Browser die lokale Speicherung nicht zulässt.");
    if (dialog.open) dialog.close();
    // Keep keyboard focus on a visible control when the map replaces its placeholder.
    if (choices.maps && active.id === "map-consent-load") {
      document.getElementById("map-consent-revoke").focus({ preventScroll: true });
    } else if (!choices.maps && active.id === "map-consent-revoke") {
      document.getElementById("map-consent-load").focus({ preventScroll: true });
    }
  }

  const loadButton = document.getElementById("map-consent-load");
  loadButton.hidden = false;
  loadButton.addEventListener("click", () => saveConsent({ maps: true }));
  document.getElementById("map-consent-revoke").addEventListener("click", () => saveConsent(emptyChoices()));

  document.querySelectorAll("[data-consent-open]").forEach((button) => {
    button.addEventListener("click", openSettings);
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-controls", "cookie-settings");
    button.hidden = false;
  });
  document.querySelectorAll("[data-consent-action]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.consentAction === "accept") saveConsent({ maps: true });
      if (button.dataset.consentAction === "reject") saveConsent(emptyChoices());
    });
  });
  document.getElementById("cookie-save").addEventListener("click", () => {
    saveConsent({ maps: mapsInput.checked });
  });
  document.getElementById("cookie-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const controls = Array.from(dialog.querySelectorAll("button:not([disabled]), input:not([disabled]), a[href]"))
      .filter((element) => element.getClientRects().length);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  dialog.addEventListener("close", () => {
    if (returnFocus && returnFocus.isConnected && returnFocus.getClientRects().length) {
      returnFocus.focus({ preventScroll: true });
    } else {
      document.getElementById("cookie-settings-reopen").focus({ preventScroll: true });
    }
  });

  document.addEventListener("praxis:languagechange", (event) => {
    translations = event.detail.translations || {};
    document.querySelectorAll("[data-consent-text]").forEach((element) => {
      const text = translations[element.dataset.consentText];
      if (typeof text === "string") element.textContent = text;
    });
    document.querySelectorAll("[data-consent-aria-label]").forEach((element) => {
      const text = translations[element.dataset.consentAriaLabel];
      if (typeof text === "string") element.setAttribute("aria-label", text);
    });
    status.textContent = "";
  });
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) syncStoredConsent();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) syncStoredConsent();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && storageAvailable) syncStoredConsent();
  });
  syncStoredConsent();
})();
