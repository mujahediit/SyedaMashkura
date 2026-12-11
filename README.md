# Dr. Syeda Mashkura Hasaniya — Academic & Islamic Learning Website

A lightweight, mobile-first, **zero-server Multi-Page HTML** personal academic website built in **Academic Journal Style** for **Dr. Syeda Mashkura Hasaniya** — Hyderabad-based PhD scholar in Arabic (MANUU), Islamic educator, translator, and speaker.

**No build tools or local server required:** double-click **`index.html`** directly from Windows Explorer to open the full website in your browser.

See [`RESEARCH_INVENTORY.md`](./RESEARCH_INVENTORY.md) for the complete research inventory, verified sources, and placeholder items awaiting confirmation.

---

## Folder Structure

```text
├── index.html          # Homepage (double-click to open directly!)
├── about.html          # Academic biography & qualifications
├── lectures.html       # All 13 official YouTube playlists + search, filter & sort
├── shorts.html         # All 6 official YouTube Shorts
├── books.html          # Verified academic records + clearly labelled DEMO library
├── courses.html        # Verified public courses + clearly labelled Sample Courses
├── research.html       # MANUU PhD thesis & Arabic article records
├── contact.html        # Enquiry form + verified official channels
├── css/
│   └── styles.css      # Complete Academic Journal Style CSS
├── js/
│   ├── data.js         # ONE file for all editable content across all 8 pages
│   ├── layout.js       # ONE file for Header, Footer, Mobile Menu & YouTube Modal
│   └── pages.js        # Page renderers & search/filter/sort/contact interactivity
├── images/
│   └── hero-academic-desk.jpg
├── scripts/
│   └── sync-youtube.mjs # Optional YouTube Data API v3 CLI helper
├── favicon.svg
├── robots.txt
└── sitemap.xml
```

---

## How to Update Everything From One Place

- **Header, Navigation & Footer:** Edit `js/layout.js` (and `navigation` in `js/data.js`). Changes apply to all 8 HTML pages automatically.
- **Biography, Qualifications, Research & Social Links:** Edit `profile` and `publications` in `js/data.js`.
- **YouTube Playlists & Shorts:** Edit `playlists` and `shorts` in `js/data.js`.
- **Books & Courses:** Edit `books` and `courses` in `js/data.js` — replace `demo: true` entries with verified details and set `verified: true, demo: false`.
- **Hero Image:** Replace `images/hero-academic-desk.jpg`.
- **Contact Form Delivery:** Set `contactFormEndpoint` at the top of `js/data.js` to your Formspree, Web3Forms, or Netlify Forms endpoint URL.
- **Optional YouTube Data API v3 Refresh:**
  ```bash
  YOUTUBE_API_KEY="your_key" node scripts/sync-youtube.mjs
  ```

---

## Deployment

Upload the entire folder as-is to **any** web host — **GitHub Pages, Netlify, Vercel, Cloudflare Pages, or cPanel shared hosting** — with zero build step required.
