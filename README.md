# Surayai — AI studio website

Static website, Arabic (`index.html`, default) and English (`en.html`).

- No build step: open `index.html` or host the folder as-is (GitHub Pages, Netlify, Vercel, any static host).
- `assets/vue.global.prod.js` — Vue 3.4.38, bundled locally (no CDN needed).
- `assets/dc-shim.js` — tiny runtime that renders each page's template and state.
- Fonts load from Google Fonts.

## Publish on GitHub Pages
Settings → Pages → Source: "Deploy from a branch" → Branch: `main` / root → Save.
To use a custom domain (e.g. surayaai.com), add it under Settings → Pages → Custom domain,
then point the domain's DNS to GitHub Pages.

## Before going live
- Replace the contact email `info@surayai.com` with your real address (search both HTML files).
- Review the privacy policy and terms text in the footer.
