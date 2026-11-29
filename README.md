# Surayai — AI studio website

**Live site:** [surayai.com](https://surayai.com)

## What is Surayai?

Surayai is an AI studio based in Riyadh that turns ideas into websites, content and intelligent systems, in both Arabic and English. We help businesses, schools and individuals use AI to save time, serve customers faster and look professional online.

### What we do

- **AI chat & customer service:** assistants that answer customers from your approved company knowledge, handle WhatsApp replies, orders and bookings around the clock, qualify sales leads and recommend products.
- **Documents & data:** pulling key information out of contracts, invoices and files, turning numbers into clear reports and dashboards, and reading reviews to show how customers feel.
- **Automation:** connecting your tools so routine work (emails, HR reports, internal search across policies and files) runs by itself.
- **Content & creative:** social posts, ad copy and product descriptions in your brand's voice, AI-generated product shots and promo videos, Arabic–English translation, subtitles and meeting transcripts.
- **Personal websites:** portfolio sites, online CVs and event invitation pages (weddings, graduations, launches), with full right-to-left Arabic support.

### Who it's for

Clinics, online stores, real estate, schools, restaurants, law firms, accounting offices, manufacturing and warehouses, service companies, marketing agencies, and individuals such as freelancers and job seekers.

### How we work

We start by studying your business and mapping where AI can save time and money. Then we build the solution and refine it with you. Once the project is paid for, the website and domain belong to you.

---

## About this repository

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
