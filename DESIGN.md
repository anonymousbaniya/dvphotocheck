# DESIGN.md — DVPhotoCheck (dvphotocheck.tech)

## Direction (unslop)
- **Product:** Free zero-upload browser workbench that checks, crops, and formats U.S. Diversity Visa (Green Card Lottery) photos to official 600×600 px / 240 KB specs, with automatic eyeglasses detection and applicant toolkit.
- **Character:** Consular, exacting, calm, reassuring.
- **World:** Archival passport photo studio and optical inspection desk: matte warm-ivory cotton stock (`#F6F3EC`), deep obsidian viewfinder housing (`#14171D`), subtle hairlines (`#DFDBD0`), and one ink-stamped Consular Cobalt (`#1B43A8`) accent.
- **Moments:** (1) The live optical proof sheet in the homepage hero displaying a calibrated specimen portrait inside corner reticle ticks before upload and becoming the live crop canvas once a photo is loaded; (2) The side-by-side accepted vs. rejected specimen strip with crisp, text-free photographs.
- **Signature:** Four optical corner L-tick reticles paired with hairline tabular measurement readouts (`tabular-nums`) and sentence-case status stamps.

## Color System (WCAG AA Verified)
- Primary paper canvas: `#F6F3EC`
- Recessed ledger surface: `#EDE9DF`
- Photographic sheet / surface: `#FFFFFF`
- Darkroom viewfinder housing (portrait frame only): `#14171D`
- Primary ink: `#14171D`
- Secondary body ink: `#3D434E`
- Muted metadata ink: `#5C626E`
- Hairline border: `#DFDBD0`
- Control boundary: `#848A94`
- Brand accent: Consular Cobalt `#1B43A8` (hover `#16368A`, wash `#ECF1FB`)
- Semantic status stamps only:
  - Pass: `#0D5D43` on `#EAF6F1` border `#B6DFCE`
  - Warning: `#8A4808` on `#FEF5E6` border `#F0D5A2`
  - Fail: `#931A35` on `#FCEEF1` border `#EDC2CC`

## Typography
- Display headings: `Instrument Serif` (weight `400`, normal style, tight tracking at display sizes)
- UI & prose: `Plus Jakarta Sans` (weights `400`, `500`, `600`, sentence case everywhere)
- Readouts & byte counts: `JetBrains Mono` (weights `400`, `500`, `tabular-nums`)

## Craft Rules
- No decorative eyebrow pill badges, no gradients, no glowing marks, no confetti, no uppercase tracked section headers, no trailing periods on headlines/labels/buttons, no em dashes (`—`).
- Motion uses one easing curve (`cubic-bezier(0.22, 1, 0.36, 1)`) on named properties only and respects `prefers-reduced-motion`.
- All interactive elements meet ≥ 44×44 px touch targets on mobile, visible `:focus-visible` outlines, and full empty/loading/error states.
