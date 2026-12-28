# Zeeshaan — Portfolio

Terminal-style portfolio of **Shaik Zeeshaan Suhail**, Full-Stack Developer and Computer Science student at SRM University AP.

**Live site:** [zeeshaan.vercel.app](https://zeeshaan.vercel.app)

## What is inside

- Five pages: Home, About, Work, Off-screen gallery, and Contact.
- Light and dark themes.
- Live GitHub contribution and LeetCode activity, refreshed every night by a GitHub Actions workflow.
- Project case studies for CrawlSync and the eSign Platform.
- A contact form that sends mail through Web3Forms.
- Search-friendly paths (`/about`, `/work`, `/contact`, `/gallery`), one HTML file per page with its own title, description, and link preview tags, plus `robots.txt` and `sitemap.xml`.

## Stack

React 19 · Vite 8 · plain CSS · GitHub Actions · Vercel

## Run locally

```bash
npm install
npm run dev       # local dev server
npm run build     # production build into dist/, one HTML file per page
npm run preview   # preview the production build
npm run lint      # eslint
```

To make the contact form work locally, copy `.env.example` to `.env.local` and set `VITE_WEB3FORMS_KEY` from [web3forms.com](https://web3forms.com).

Optional snapshot refresh:

```bash
npm run sync:github    # GitHub contribution snapshot
npm run sync:leetcode  # LeetCode snapshot
```

## Project layout

| Path | Purpose |
| :--- | :--- |
| `src/data/portfolioData.js` | Single source of truth for all site copy |
| `src/components/` | Page and section components |
| `src/hooks/` | Theme, routing, and activity data hooks |
| `src/lib/seo.js` | Page titles, descriptions, and link preview tags |
| `scripts/` | Build and snapshot scripts |
| `public/` | Images, fonts, preview image, `robots.txt`, and `sitemap.xml` |
| `.github/workflows/sync-activity.yml` | Nightly GitHub and LeetCode snapshot refresh |
