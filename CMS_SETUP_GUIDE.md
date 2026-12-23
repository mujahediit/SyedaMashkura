# CMS, Cloudflare Pages & Contact Form Setup Guide

This website uses **Sveltia CMS** (a fast, mobile-friendly, 100% Decap-compatible Git-backed CMS) with **GitHub** as the content backend and **Cloudflare Pages** (with built-in OAuth Functions) for automatic deployment.

---

## 1. Push Project to GitHub

1. Create a GitHub repository (public or private) — e.g. `YOUR_GITHUB_USERNAME/dr-syeda-mashkura-website`.
2. Push this project folder to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit with Sveltia CMS"
   git branch -M main
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

---

## 2. Deploy on Cloudflare Pages

1. Go to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Select your GitHub repository and branch (`main`).
3. Configure Build Settings:
   - **Framework preset:** `None`
   - **Build command:** `node scripts/build-content.mjs`
   - **Build output directory:** `.` (project root)
4. Click **Save and Deploy**.
5. *(Optional)* Add your **Custom Domain** under **Custom domains** in Cloudflare Pages — HTTPS is provisioned automatically.

Every time you publish or edit content in `/admin/`, Sveltia CMS commits directly to GitHub, which automatically triggers a fresh Cloudflare Pages build and deployment (~20–30 seconds).

---

## 3. Configure GitHub OAuth for `/admin/` Login

No tokens or secrets are ever stored in frontend code. Authentication is handled server-side by `functions/api/auth.js` and `functions/api/callback.js`.

1. In GitHub, go to **Settings → Developer settings → OAuth Apps → New OAuth App**:
   - **Application name:** `Dr. Syeda Mashkura Website CMS`
   - **Homepage URL:** `https://YOUR_SITE_DOMAIN` (your Cloudflare Pages URL or custom domain)
   - **Authorization callback URL:** `https://YOUR_SITE_DOMAIN/api/callback`
2. Click **Register application**, then generate a **Client Secret**.
3. In **Cloudflare Dashboard → your Pages project → Settings → Environment variables** (Production & Preview):
   - Add `GITHUB_CLIENT_ID` = *(your GitHub OAuth Client ID)*
   - Add `GITHUB_CLIENT_SECRET` = *(your GitHub OAuth Client Secret — click Encrypt)*
4. Update the 3 placeholder lines at the top of `admin/config.yml`:
   ```yaml
   backend:
     name: github
     repo: YOUR_GITHUB_USERNAME/YOUR_REPO_NAME
     branch: main
     base_url: https://YOUR_SITE_DOMAIN
     auth_endpoint: api/auth

   site_url: https://YOUR_SITE_DOMAIN
   display_url: https://YOUR_SITE_DOMAIN
   ```
5. Commit & push `admin/config.yml` (or trigger a redeploy in Cloudflare Pages so the new environment variables take effect).
6. Visit `https://YOUR_SITE_DOMAIN/admin/` and click **Sign in with GitHub**.

---

## 4. Connect the Contact Form (Web3Forms or Formspree)

The contact form includes client-side validation, a hidden anti-spam honeypot field, loading states, and real error/success handling.

### Option A: Web3Forms (Recommended — Free, No Backend Needed)
1. Visit [https://web3forms.com](https://web3forms.com), enter Dr. Syeda Mashkura's designated enquiry email address, and receive your **Access Key** by email.
2. Open `/admin/` → **Site & Contact Settings** → **Contact Form & Domain Settings**.
3. Set **Contact Form Service** to `Web3Forms (Recommended)` and paste your **Web3Forms Access Key**.
4. Click **Save** — Cloudflare Pages rebuilds automatically and the contact form is live.

### Option B: Formspree
1. Create a form at [https://formspree.io](https://formspree.io) linked to the designated email address and copy the endpoint (`https://formspree.io/f/xxxxxxxx`).
2. In `/admin/` → **Site & Contact Settings**, select `Formspree / Custom JSON Endpoint`, paste the URL, and click **Save**.

---

## 5. Managing Content via `/admin/`

- **Draft vs. Published:** Toggle **Save as Draft** ON to keep an item hidden from the live site; toggle it OFF and click **Save** to publish.
- **Image Optimization:** Sveltia CMS automatically resizes and converts uploaded images to **WebP** before committing them to `images/uploads/`.
- **YouTube Playlists & Shorts:** Just paste the YouTube URL — IDs, embeds, and fallback thumbnails are generated automatically during build.
- **Gallery:** Upload photos under **Gallery** in `/admin/`. Once at least one published photo exists, an **Academic Gallery** section with category filters and lightbox viewer automatically appears on the **About** page.
- **Local Testing:** Run `npm run build` (or `node scripts/build-content.mjs`) anytime after editing `content/` locally, then open `index.html`.
