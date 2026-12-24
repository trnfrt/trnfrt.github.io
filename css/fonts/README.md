# Self-hosted fonts

These unmodified WOFF2 files are served from this website. The browser does not need Google Fonts, a font CDN, npm or any third-party font service.

- Poppins: normal, weight 300, Latin and Latin Extended subsets.
- Caveat: normal, weight 400, Latin and Latin Extended subsets.

These match the family/weight selections of the previous Google Fonts import. Latin Extended covers German and Turkish characters such as ä, ß, Ğ, İ, ı and ş. Caveat is available when referenced in CSS; the current main text uses Poppins.

Source packages: `@fontsource/poppins@5.3.1` and `@fontsource/caveat@5.3.1`. The per-file source versions and SHA-256 digests are recorded in `manifest.json`. Each family directory includes its original copyright and SIL Open Font License in `OFL.txt`. No font binary was modified.

`../fonts.css` defines the local `@font-face` declarations with `font-display: swap` and subset-specific Unicode ranges. npm was used only to obtain the redistribution files during preparation; it is not a dependency of the deployed website.
