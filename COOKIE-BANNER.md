# Two ways to use Google Maps

The contact section offers both options at the same time:

1. **Approve and load the map** displays Google Maps inside the existing page. Nearby text explains the data transfer, possible cookies, possible US transfer, 180-day decision storage and withdrawal. Google is not contacted before approval or an existing valid Maps decision.
2. **Open directions in Google Maps** opens a normal external directions link in a new tab or the Google Maps app. The original website stays available. This link is visible before and after the embedded map loads and does not grant consent to the embed.

The site-wide consent banner has been removed. The choice is presented at the map instead. All controls and consent information are available in German and Turkish.

## Controls and saved choices

- **Deactivate map** appears below the embedded map after approval. It unloads the embed, saves a negative Maps choice and restores the placeholder.
- **Privacy information and settings** opens the detailed consent dialog. The footer provides another settings button.
- The dialog supports reviewing, saving and rejecting Maps consent. Closing it or pressing Escape does not change the saved choice.
- Existing positive and negative Maps decisions remain valid until their original expiry. The obsolete external-font choice from the first banner version is ignored.
- Choices are stored under `praxis-ft-consent` in local storage for 180 days. Expired, malformed or removed choices keep Maps blocked.
- Changes are synchronized across open tabs and rechecked when returning from the browser's page cache.
- If local storage is unavailable, approval works for the current page. An explanatory message is shown, and reloading requires approval again.
- Without JavaScript, the external directions link and local fonts still work. The embedded map stays blocked, and inactive script-dependent buttons stay hidden.
- The directions URL specifies the practice address as the destination. It does not request location access on this website.

## Local fonts

Poppins and Caveat remain self-hosted. Their WOFF2 files, German/Turkish character support, source manifest and original SIL Open Font Licenses are unchanged from the local-fonts package. No Google Fonts request or font consent is needed.

## Deploy

Merge the package into your existing site. Keep your existing image folder: the original source upload did not contain `images/`.

The Maps integration uses these files:

- `index.html`
- `js/cookie-consent.js`
- `js/main.js` (translation URL version)
- `css/cookie-consent.css`
- `language/de.json`
- `language/tr.json`

The package also contains the existing local-font files and other source files. Local stylesheet, script and translation URLs use a version parameter to avoid reusing older cached files.

No build step or npm dependency is required to deploy. Serve the site over HTTP/HTTPS because its existing language loader requests JSON files. Root, `/index.html` and project-subdirectory URLs are supported.

Historical HTML/offline pages and archived documents are preserved from the upload. The main page is the consent integration target.

The package now includes German (`datenschutz.html`) and Turkish (`gizlilik.html`) website privacy pages. The footer and Maps settings link to the selected language. These static pages remain readable with JavaScript disabled.

This first privacy commit documents the confirmed website processing. Practice-specific messaging, appointments, access and retention details remain for the follow-up after the owner's four answers. The Impressum and professional-qualification wording are separate tasks.

Additional privacy files: `datenschutz.html`, `gizlilik.html` and `css/privacy.css`. `js/main.js`, `css/cookie-consent.css`, the main-page links and the language labels are updated for this integration. The initial default language is not written automatically; selecting a language on the main website saves that preference. Privacy-page return links carry the selected display language in their query string.

Public navigation uses the custom domain and relative links. The privacy notice identifies GitHub as hosting provider and links to its corporate privacy statement, without adding the personal GitHub Pages address or a repository link.

## Verification

Eighteen Chromium browser scenarios passed. The existing Maps checks cover default blocking with both options visible, an independent directions popup, inline consent on the same page, withdrawal and reload, privacy settings and keyboard behavior, German/Turkish controls, previous decisions and expiry, malformed/expired preferences, blocked storage, cross-tab withdrawal, JavaScript disabled, mobile widths (320/390/768px), desktop, direct `/index.html` navigation and a project subdirectory.

The privacy checks cover language-aware footer/dialog links, both static pages with JavaScript disabled, language navigation and return links, storage only after an explicit language choice, blocked storage, section links, narrow screens and project-subdirectory URLs. All 44 original image/picture/source entries are preserved. Existing translation values, font files, the Maps consent script, main site styles, `CNAME`, `.gitignore` and archived files are unchanged from the latest source ZIP.

The tests rendered the actual site and local font files through request interception. Google responses were mocked. They verify the outgoing destination URLs, map gating, popup behavior and font decoding, rather than Google's live service availability. Image rendering remains limited by the source ZIP's missing image folder.
