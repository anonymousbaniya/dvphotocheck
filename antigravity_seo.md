# Master SEO Execution Prompt for Antigravity (`dvphotocheck.tech`)

Copy everything below the line and paste it directly into your Antigravity agent chat inside your `dvphotocheck.tech` project workspace:

---

You are an elite Technical & On-Page SEO Engineer. Your objective is to audit this entire codebase for **https://www.google.com/url?sa=E\&source=gmail\&q=https://dvphotocheck.tech/** and implement a complete, production-ready SEO architecture so the website ranks in the **Top 3 on Google Page 1** for the exact-match brand query **`dvphotocheck`** as well as high-intent queries like **`dv photo check`**, **`dv lottery photo checker`**, **`green card photo checker`**, and **`600x600 dv lottery photo tool`**.

### Context & Current SERP Audit Findings
1. **Zero Current Indexing**: `site:dvphotocheck.tech` and `"dvphotocheck"` currently return 0 indexed pages on Google.
2. **Exact-Match Brand Token Opportunity**: No competitor currently owns the single-word token **`DVPhotoCheck`**. Instead, Google autocorrects/splits `dvphotocheck` into `"dv photo check"` and ranks:
   - [DV Photo Check — Google Play App](https://play.google.com/store/apps/details?id=com.dv_lottery_photo_checker_tool)
   - [DVPhoto.app](https://dvphoto.app/en/) ([Terms](https://dvphoto.app/en/terms), [Privacy](https://dvphoto.app/en/privacy))
   - [GreenCardPhotoCheck.com](https://www.greencardphotocheck.com/)
   - [DVChecker.com](https://dvchecker.com/)
   - [U.S. Department of State Photo Tool](https://tsg.phototool.state.gov/photo) & [Official DV Photo Requirements](https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html)
   - [PhotoGov.net](https://photogov.net/documents/dv-lottery-photo-tool/) & [PhotoAiD](https://photoaid.com/en-au/dv-lottery-photo-checker)
3. **Core Strategy**: We must establish `https://dvphotocheck.tech/` as the canonical entity for both **`DVPhotoCheck`** (single word) and **`DV Photo Check`** (spaced) across all HTML metadata, JSON-LD structured data, crawlable static/SSR HTML copy, and technical discovery files.

---

### Phase 1: Codebase Discovery & Diagnostic Report (Do This First)
Inspect the repository structure and report back (while immediately proceeding to Phase 2):
1. **Framework & Rendering Mode**: Identify whether this project uses Next.js (App/Pages router), Vite + React/Vue, Astro, plain HTML/JS, or a backend framework, and check whether crawlers receive rendered HTML or an empty client-side `<div id="root"></div>`.
2. **Existing SEO Gaps**: Check all HTML entry points, layouts, routes, meta tags, heading tags (`<h1>`–`<h3>`), image `alt` attributes, `robots.txt`, `sitemap.xml`, and web manifest files.
3. **Crawler Blockers**: Check middleware, headers (`vercel.json`, `netlify.toml`, `_headers`, or server configs) to ensure `X-Robots-Tag` or bot protection is not blocking `Googlebot`.

---

### Phase 2: Implement Technical & On-Page SEO Directly in the Codebase
Modify and create the necessary files in this repository to implement all of the following without breaking existing functionality or UI styling:

#### 1. Root `<head>` Metadata & Canonical Tags
Update the main entry point (`index.html`, `app/layout.tsx`, or equivalent head manager) with:
- **Title Tag**: `DVPhotoCheck (DV Photo Check) — Free US DV Lottery Photo Checker & 600x600 Tool`
- **Meta Description**: `Use DVPhotoCheck (dvphotocheck.tech) to instantly verify and crop your US Diversity Visa (Green Card Lottery) photo. Free 600x600 px, 240 KB, head size & background compliance check.`
- **Canonical URL**: `<link rel="canonical" href="https://dvphotocheck.tech/" />` (and dynamic canonicals if multiple routes exist).
- **Robots Meta**: `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`
- **Open Graph & Twitter/X Cards**: Complete `og:title`, `og:description`, `og:url` (`https://dvphotocheck.tech/`), `og:site_name` (`DVPhotoCheck`), `og:type` (`website`), `og:image`, and `twitter:card` (`summary_large_image`).
- **Favicons & Manifest**: Ensure `manifest.json` / `site.webmanifest` sets `"name": "DVPhotoCheck — DV Lottery Photo Checker"` and `"short_name": "DVPhotoCheck"`.

#### 2. Rich JSON-LD Structured Data (`@graph`)
Inject a valid `<script type="application/ld+json">` block into the `<head>` containing a combined `@graph` with:
- **`WebSite` schema**:
  - `"name": "DVPhotoCheck"`
  - `"alternateName": ["DV Photo Check", "dvphotocheck", "dvphotocheck.tech", "DV Lottery Photo Checker"]`
  - `"url": "https://dvphotocheck.tech/"`
- **`SoftwareApplication` schema**:
  - `"name": "DVPhotoCheck — Free DV Lottery Photo Checker"`
  - `"alternateName": "dvphotocheck"`
  - `"applicationCategory": "UtilitiesApplication"`
  - `"operatingSystem": "Web Browser"`
  - `"offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }`
- **`FAQPage` schema**:
  - Include 4–5 high-intent Q&As covering:
    1. *What does DVPhotoCheck verify on a U.S. Diversity Visa Lottery photo?*
    2. *What are the official U.S. DV Lottery photo requirements (600x600 pixels, 240 KB, JPEG)?*
    3. *How do I check my head size (50%–69%) and eye level (56%–69%) on DVPhotoCheck?*
    4. *Is DVPhotoCheck (dvphotocheck.tech) free and private?*

#### 3. Semantic, Crawlable On-Page HTML Copy (SSR / Pre-rendered / Static Fallback)
Ensure Googlebot can read rich semantic HTML immediately in the initial document response (not hidden behind client-only JS interaction). Integrate clean, well-styled sections below or around the interactive checker tool that match the site's existing UI design:
- **Primary `<h1>`**: Must explicitly include both `DVPhotoCheck` and `DV Photo Check` / `DV Lottery Photo Checker`.
- **How It Works Section (`<h2>`)**: 3-step explanation of uploading, instant biometric/pixel validation, and downloading a compliant 600×600 JPEG.
- **Official U.S. Department of State Requirements Table (`<h2>` + `<table>`)**: A structured HTML table listing every official [U.S. Department of State DV photo specification](https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html):
  - Dimensions: `600 × 600 pixels` (square 1:1)
  - File Format & Size: `JPEG (.jpg)`, maximum `240 KB`
  - Color Space: `24-bit sRGB color`
  - Head Height: `50% to 69%` of total image height
  - Eye Level: `56% to 69%` from bottom edge
  - Background: Plain white or off-white, no shadows
  - Glasses & Accessories: No eyeglasses; neutral facial expression
- **FAQ Section (`<h2>`)**: Visible accordion or section matching the `FAQPage` JSON-LD questions.
- **Outbound Authority Citation**: Include an external link with `rel="noopener" target="_blank"` to the official [U.S. Department of State Visa Photo Requirements](https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html) and official [Photo Tool](https://tsg.phototool.state.gov/photo) to establish topical trust and clear non-affiliation disclaimers in the footer.

#### 4. `robots.txt` and `sitemap.xml`
Create or update `robots.txt` and `sitemap.xml` in the public/static root directory (or Next.js `app/robots.ts` and `app/sitemap.ts`):
- `robots.txt` must allow all crawlers (`User-agent: *`, `Allow: /`) and point to `Sitemap: https://dvphotocheck.tech/sitemap.xml`.
- `sitemap.xml` must list `https://dvphotocheck.tech/` and all indexable routes with valid `<lastmod>`, `<changefreq>`, and `<priority>`.

#### 5. Performance, Core Web Vitals & Accessibility Audit
- Ensure all `<img>` and `<svg>` elements have descriptive `alt` text containing relevant terms where natural, plus explicit `width` and `height` attributes to prevent Cumulative Layout Shift (CLS).
- Ensure fonts use `font-display: swap` and non-critical scripts are deferred.

---

### Phase 3: Verification & Output Summary
After making all file edits:
1. Run the project's build/typecheck command (`npm run build` or equivalent) and fix any errors.
2. Verify that the generated production output (`dist/` or `.next/` or static HTML) contains the rendered `<title>`, `<meta>`, JSON-LD `<script>`, `<h1>`, `robots.txt`, and `sitemap.xml`.
3. Provide a clear summary of every file you created or modified, plus a short checklist of anything I need to do manually outside the repo (such as Google Search Console verification).
