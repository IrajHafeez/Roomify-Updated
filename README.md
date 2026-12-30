# Roomify — Interior Design, Catalog & Room Planner (v2.0)

Updated version of the **Roomify** HCI web project. The original files in the parent folder were left untouched; all improvements live in this directory.

## How to Run
- Open **`index.html`** directly in any modern browser (Chrome, Edge, Firefox, Safari) — no build tools or installation required.
- Or serve this folder locally with VS Code **Live Server**, `npx serve`, or deploy directly to GitHub Pages / Netlify / Vercel.

## What Changed
### Removed
- Removed **Photo Analysis** tab and all photo-upload / AI analysis code.
- Removed **Design Analysis** tab and automated scoring panel.
- Removed all references to external AI artifacts/platforms (`claude.ai`, `window.claude`, etc.).

### Redesigned & Upgraded
- **Real architectural aesthetic**: Replaced generic flat styling and rectangle placeholders with a refined **Warm Limestone (`#F7F5F0`), Deep Forest Pine (`#2A493D`), and Brushed Walnut (`#9E6240`)** palette, paired with `DM Serif Display` + `Inter` + `JetBrains Mono` typography and full Light/Dark mode support.
- **Front Page (`#home`)**: Features three bespoke photorealistic editorial interior photographs (`assets/hero-living.jpg`, `assets/room-bedroom.jpg`, `assets/room-dining.jpg`), quick-start room tiles, material stories, recommended pieces, ready-to-customize layouts, and a 3-step architectural workflow.
- **Upgraded Catalog (`#catalog`)**: 96 furniture pieces enriched with SKUs, materials, design styles, room suitability, star ratings, review counts, lead times, finish swatches (live preview on each card), wishlist hearts, category counts, multi-facet filters (category, style, price range, room fit, saved-only), search across name/material/SKU/style, and sorting.
- **Color Schemes Studio (`#colors`)**: 12 curated 5-tone architectural palettes with mood filtering, named paint swatches, click-to-copy hex codes, live room elevation previews, and an interactive Custom Paint Lab with real **WCAG wall-to-floor contrast calculation**.
- **2D Room Planner (`#planner`)**: Added **Undo/Redo** (`Ctrl+Z`/`Ctrl+Y`), **Snap-to-Grid**, **Zoom** controls with live foot rulers, **Collision warning** highlights, live **floor coverage %**, **rail search**, **Duplicate** (`Ctrl+D`), **Arrow key nudging**, and **Export Floorplan PNG**.
- **3D Room View (`#view3d`) & My House (`#house`)**: Added architectural baseboards, **Top-Down / Corner / Inside** camera presets, **Save 3D Snapshot (PNG)**, live multi-room area/cost stats, and 3 one-click house presets (**Studio Loft**, **1-Bed Apartment**, **Family Home**).

### New Pages Added (12 Connected Views Total — Exceeds 10-Page Minimum)
1. **Home** (`#home`)
2. **Catalog** (`#catalog`)
3. **Product Detail** (`#product`) — finish switcher, ft/cm dimensions, specs, care notes, quantity add-to-room, pairings
4. **Inspiration / Lookbook** (`#inspiration`) — filterable curated rooms with floorplan previews, budgets, and palettes
5. **Room Planner** (`#planner`)
6. **3D Room View** (`#view3d`)
7. **My House** (`#house`)
8. **Color Schemes** (`#colors`)
9. **Materials & Finishes** (`#materials`) — 16 textured architectural surfaces across Flooring, Walls, Textiles, Wood & Metal
10. **Budget & Quote** (`#budget`) — itemized bill of materials, budget cap progress bar, delivery/tax toggles, CSV export, print view, and quote confirmation modal
11. **My Designs** (`#designs`) — saved rooms, templates, duplicate, JSON export/import backup
12. **Login / Account** (`#login`) — local SHA-256 salted account auth, saved counts, light/dark toggle, privacy preferences

## Example Connected Task Flows (for HCI Report)
- **Flow A (Discover → Spec → Plan → Budget)**: `Home` → `Catalog` (search/filter) → `Product Detail` (select finish & qty) → `Room Planner` (arrange & export PNG) → `Budget & Quote` (review total & confirm quote).
- **Flow B (Account → Template → 3D → Save)**: `Login` (create account) → `Inspiration` (pick curated room) → `3D View` (test surfaces & lighting) → `Room Planner` (save design) → `My Designs` (reopen or export JSON).
