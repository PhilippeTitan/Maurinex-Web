# Project Context — Maurinex Web

Last updated: 2025-12-19

## Purpose
A small static multi-page site (index, services, about, contact) with: local i18n JSONs, an accessible Services section, a desktop carousel + detail panel, and a simplified mobile presentation (JSON-backed list). The project avoids external CDNs and uses vanilla JS/CSS.

## Workspace root
c:\MAURINEX\Maurinex Web

## Key files
- `index.html` — home page; page-transition opt-in and language selector present.
- `about.html` — about page; per-word flash/blur animations for the lead paragraph.
- `services.html` — Services page; desktop carousel + detail panel; mobile shows a JSON-backed `.mobile-service-list` with icons, features, and prices. Mobile interactions (card clicks, nested carousels) have been disabled. A centered hexagon mobile menu and a right-aligned language hex exist in the header.
- `contact.html` — contact page; language selector and page-transition scaffolding.
- `translations/` — expected folder with `fr.json`, `en.json`, `es.json` and `details_<lang>.json` files (used by `getTranslations` / `getDetails` JS helpers).

## Recent notable changes
- Added page-transition opt-in script to avoid hiding content when reveal script is missing.
## Project Context — Maurinex Web

Last updated: 2025-12-19 (refreshed to reflect current files)

Purpose
-------
A small static multi-page site (index, services, about, contact) that uses vanilla JS/CSS, JSON-backed translations, an accessible desktop Services carousel with a slide-in detail panel, and a simplified mobile experience that prefers static lists and lightweight hexagon controls.

Workspace root
--------------
c:\MAURINEX\Maurinex Web

Key files (current state)
-------------------------
- `index.html`
  - Home page with a blurred background pseudo-element (local image), centered header, and the premium hexagon language selector (conic-gradient glow + inner dark face).
  - Centered mobile menu hexagon is present and displayed on mobile; `.site-nav` links are hidden on mobile.

- `about.html`
  - Per-word flash/animate behavior for the `.lead` paragraph (split into `.word` spans and animated via CSS/JS).
  - Language hex present and animated; centered mobile menu hex also available on mobile.

- `services.html`
  - Desktop: main service carousel and a 3D detail panel (`.detail-panel`) with nested per-card slides and keyboard/touch interactions.
  - Mobile: carousel and nested carousel logic are disabled; replaced by a JSON-backed `.mobile-service-list` inserted after `.cards-container`.
    - Each category renders as a `section` heading and `.mobile-service-item` entries showing a single icon (prefer `svc.icon`, fallback to `entry.icon`), title/subtitle, description, `features` badges, `priceRanges`, and optional `badge` text.
    - Removed duplicate icons; visual separators added between children.
    - Mobile uses a single scrolling system (the `body`) — the `.mobile-service-list` does not create an internal scroll area.
  - Cards no longer open the detail panel on mobile; handlers are gated by `isMobileView()` / `body.is-mobile` and tabindexes are adjusted for accessibility.
  - Header contains the centered menu hex and the right-aligned language hex.

- `contact.html`
  - Contact information panel and same header pattern: centered menu hex (mobile) and language hex.

- `translations/` (expected)
  - `fr.json`, `en.json`, `es.json` for UI strings and `details_<lang>.json` for services/detail content used by `getTranslations()` and `getDetails()`.

Recent notable edits (summary)
-----------------------------
- Page transitions: small early head script added to opt-in to CSS page-fade behavior so pages remain visible if reveal scripts fail.
- `detail-panel` moved into the document body and wired to dynamic rendering from `details_<lang>.json` on desktop.
- Mobile UX pivot:
  - Desktop interactions (3D carousel, nested carousels, keyboard/touch navigation) are preserved.
  - Mobile avoids heavy animation and carousels: it renders a semantic list from `details_<lang>.json`, shows icons/features/prices, and disables card click-to-open behavior.
  - Single-page scroll implemented (body scroll) to avoid nested scroll regions.
  - Centered menu hexagon added — toggles a stacked hex-shaped dropdown of navigation hexes on mobile. Language hex remains at the right.

Accessibility & behavior notes
-----------------------------
- Detail panel: focus is moved to the panel on open and restored on close; `inert` is used where available and ARIA states are applied.
- Mobile list items are keyboard-focusable and navigate to desktop detail when appropriate (on desktop only); on mobile the items are non-interactive regarding detail opening.

How the mobile list is generated
--------------------------------
- `renderMobileServiceList()` (in `services.html`) calls `getDetails(lang)` to obtain an array of categories. It creates a `.mobile-service-list` with `section` entries and `.mobile-service-item` blocks per service.
- Fields used: `icon` (per service or per section fallback), `h3`/`title`, `subtitle`, `description`, `features` (array), `priceRanges` (array), `badge`.

Local testing
-------------
1. Start a static server from the workspace root and open `services.html` in desktop and mobile emulation:

```powershell
# from c:\MAURINEX\Maurinex Web
python -m http.server 8080
# then visit http://localhost:8080/services.html
```

2. Verify:
   - Mobile: the centered hex menu appears, expands to show three hex nav buttons, and the full `.mobile-service-list` is scrollable via the page (single scroll).
   - Mobile: cards are static and do not open the detail panel; all service information (icons, features, price ranges) is visible in the list.
   - Desktop: carousel and detail panel interactions (keyboard, nested slides) function as expected.
   - Language switching updates UI strings and refreshes the mobile list.

Next recommended steps
----------------------
- Confirm `translations/details_<lang>.json` contains the expected fields (see "Fields used" above). If your JSON uses different keys, tell me which and I will remap the renderer.
- Visual tuning: adjust hex sizes, gradient/glow intensity, spacing, and mobile header padding after viewing in a mobile emulator.
- If you prefer the category header to show an icon instead of per-item icons (or vice versa), indicate the desired mapping.

Implementation notes
--------------------
- `-webkit-overflow-scrolling` was intentionally commented/avoided for broad compatibility; modern `touch-action` and `overscroll-behavior` are used instead.
- All changes were applied inline in the HTML files; there is no build step — run a local static server for testing.

If you'd like I can:
- Update `translations/details_<lang>.json` mapping, or
- Replace the menu hex glyph with an SVG, or
- Tweak visual styles (send exact pixel/scale preferences), and
- Run a short checklist producing screenshots (manual) you can review.

---
If you want further edits to this summary or a different structure (per-file CHANGELOG lines, git commit references), tell me which format you prefer and I'll update `CONTEXT.md`.