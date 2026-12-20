# DV Photo Check (DVPhotoCheck)

A free, privacy-first, client-side **DV photo check** and biometric cropper for the U.S. Electronic Diversity Visa (Green Card Lottery) program: **[https://dvphotocheck.tech/](https://dvphotocheck.tech/)**.

Zero server uploads. All image processing, MediaPipe facial landmarking, eyeglasses detection, JPEG compression under 240 KB, and Web Crypto encryption execute strictly inside your browser memory.

---

## Live Tools

- **[DV Photo Check Workbench](https://dvphotocheck.tech/)**: Load, capture, or test sample portraits (glasses, tilted, compliant), check 7 core specs live including eyeglasses, auto-align head height and eye level, and export a 600×600 JPEG strictly below 240 KB or a 4×6 print sheet.
- **[13-Point DV Photo Audit](https://dvphotocheck.tech/checker)**: Full compliance check (`CHK-01` through `CHK-13`) covering JPEG magic bytes, 240 KB limit, 600×600 to 1200×1200 px dimensions, 1:1 ratio, 24-bit sRGB color, head height (50%–69%), eye level (56%–69%), centering, tilt/pose, background shadows, cheek lighting symmetry, EXIF metadata stripping, and **eyeglasses detection** (frames, wire rims, temple arms, tint, and glare).
- **[600×600 Crop Studio](https://dvphotocheck.tech/crop)**: Auto-alignment, tilt leveling, background exposure balancing, live eyeglasses warning, 4×6 inch (300 DPI) print sheet generator, and multi-member family ZIP packager.
- **[Eligibility Calculator](https://dvphotocheck.tech/eligibility)**: Birth-country chargeability, spouse/parent cross-chargeability (`INA § 202(b)`), and education/O*NET Job Zone 4–5 rules.
- **[Entry & Selectee Checklist](https://dvphotocheck.tech/checklist)**: Local progress tracker covering registration through Entrant Status Check, DS-260, and interview prep.
- **[Confirmation Vault](https://dvphotocheck.tech/vault)**: Local PBKDF2 + AES-256-GCM encrypted backup for 16-character confirmation numbers with printable PNG cards.
- **[Applicant Guides](https://dvphotocheck.tech/guides)**: Eight reference manuals grounded in `22 C.F.R. § 42.33` and `9 FAM 502.6`.

---

## Tech Stack

- **Framework:** [Next.js 14](https://nextjs.org/) (App Router, static export to `out/`)
- **UI & Styling:** [React 18](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/), [Lucide React](https://lucide.dev/)
- **Computer Vision:** [@mediapipe/tasks-vision](https://developers.google.com/mediapipe/solutions/vision/face_landmarker) (FaceLandmarker WASM, pinned to `0.10.35`)
- **Eyeglasses Detection:** Rotation- and scale-normalized multi-signal CV patch check (`src/lib/validators/glasses-detector.ts`)
- **Image Processing:** HTML5 Canvas, Sharp (build-time tests), `heic2any` (Apple HEIC/HEIF conversion), `jszip`

---

## Getting Started Locally

```bash
git clone https://github.com/anonymousbaniya/dvphotocheck.git
cd dvphotocheck
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Verification & Production Build

```bash
npx tsc --noEmit
npm run lint
npm run test:photos
npm run build
```

`npm run build` outputs the static site to `out/`, ready for deployment on [Vercel](https://vercel.com) or any static host.

---

## Machine-Readable Discovery

- [`/robots.txt`](https://dvphotocheck.tech/robots.txt)
- [`/sitemap.xml`](https://dvphotocheck.tech/sitemap.xml)
- [`/llms.txt`](https://dvphotocheck.tech/llms.txt)
- [`/llms-full.txt`](https://dvphotocheck.tech/llms-full.txt)

---

## Disclaimer

DVPhotoCheck is an independent verification utility built against publicly available U.S. Department of State photo specifications (`22 C.F.R. § 42.33`). It is not affiliated with or endorsed by the U.S. Government. Official Diversity Visa entries and status checks happen exclusively and free of charge on [dvprogram.state.gov](https://dvprogram.state.gov).
