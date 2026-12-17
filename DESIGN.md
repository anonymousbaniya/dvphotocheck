# DESIGN.md — DVPhotoCheck (dvphotocheck.tech)

## Identity & Character
- **Product:** Privacy-first U.S. Diversity Visa (DV Lottery) biometric photo workbench, 12-point validator, and applicant toolkit.
- **Visual Direction:** Archival Passport Bureau & Photo Lab. Inspired by physical consular specification forms, archival ledger stationery, and optical camera viewfinders.
- **Motif:** Optical calibration reticles (corner crop ticks) paired with `1px` architectural hairlines and tabular measurement readouts.
- **Dial Settings:** `Dial: ENERGY 2 / RHYTHM 2 / MOTION 1`
  - **ENERGY 2:** Editorial serif headlines paired with purposeful interactive tools immediately above the fold.
  - **RHYTHM 2:** Consistent archival ledger grammar across all routes with deliberate variation between tool workbenches, photographic specimen splits, specification tables, and compact lists.
  - **MOTION 1:** Snappy state transitions and hover/focus feedback only; zero decorative loops, floating cards, or scroll-reveal fluff.

## Color System (WCAG AA Verified)
- **Surfaces:**
  - Primary paper canvas: `#FCFBF9`
  - Secondary archival surface: `#F4F2EC`
  - Crisp inspection sheet: `#FFFFFF`
  - Darkroom optical frame (photo canvas backdrop only): `#0F172A`
- **Ink:**
  - Primary ink: `#0F172A` (17.26:1 on `#FCFBF9`)
  - Body ink: `#334155` (10.01:1 on `#FCFBF9`)
  - Muted metadata ink: `#475569` (7.33:1 on `#FCFBF9`) / `#575E6D` (6.29:1 on `#FCFBF9`)
- **Borders:**
  - Hairline dividers: `#DDD8CE`
  - Interactive control boundaries (3:1 non-text contrast): `#7C8594`
- **Single Brand Accent:**
  - Passport Cobalt: `#1D4ED8` (6.48:1 on `#FCFBF9`; white text on `#1D4ED8` is 6.70:1)
  - Subtle cobalt wash: `#EFF6FF`
- **Semantic Statuses Only (Never Decorative):**
  - Pass: `#065F46` on `#ECFDF5` (7.29:1)
  - Warning: `#92400E` on `#FFFBEB` (6.84:1)
  - Fail: `#9F1239` on `#FFF1F2` (7.30:1)
- **Theme Policy (R-21):** Fixed daylight Archival Paper theme so white-background passport photos, printed guides, and color accuracy checks remain true to physical photographic paper.

## Typography
- **Display Headings:** `Instrument Serif` — carries consular/document authority for page titles (`h1`) and key section headings.
- **UI & Reading Prose:** `Plus Jakarta Sans` — legible across mobile and desktop toolbars, forms, and long-form guides.
- **Technical Measurements:** `JetBrains Mono` — strictly for pixel dimensions, byte budgets, hex headers, ratios, and 16-character confirmation codes (`tabular-nums`).

## Structural & Craft Rules
- No decorative eyebrow pill badges above `h1` headlines.
- No gradients, glassmorphism stacks, ambient glows, or generic SaaS card grids.
- No `Sparkles` icons or looping `animate-pulse` / `animate-ping` dots.
- No em dashes (`—`) in UI copy.
- All buttons and controls carry ≥ 44×44 px touch targets on mobile, visible `:focus-visible` indicators, `cursor: pointer`, and complete empty/loading/error states.
