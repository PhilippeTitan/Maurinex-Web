# MAURINEX — Phase 1 Discovery Report

**Date:** 2026-12-08
**Scope:** `C:\MAURINEX\Maurinex Web` (single repo, branch `main`, HEAD `64d842e2`)
**Status:** Discovery only. No files were deleted, moved, or rewritten. No deployments, no DB writes.

---

## 0. Executive summary

This repo is **one Vite + React 18 SPA** (`src/`) plus **a Netlify Functions backend** (`netlify/functions/`, 19 files) and **a static admin panel** (`public/mx-control/`, plain HTML/CSS/JS, no framework).

It is **not** a monorepo today, and the "app" and "MX Control" do not exist as separate applications inside it:

| Intended system | Reality today |
|---|---|
| Maurinex Website | This repo (`src/`, Vite SPA) |
| Maurinex App (Expo) | **Does not exist here.** An Expo app exists outside this repo at `C:\MAURINEX\Maurinex Projects\VCM App` |
| MX Control | Static files in `public/mx-control/`, copied into the website build, served at `/mx-control` |
| Shared Backend | `netlify/functions/*.cjs` + 5 Neon Postgres databases |

Three things carry almost all of the business value and must survive the reset:

1. `src/data/services.js` — 5 services / 11 priced tiers (the company's actual offer).
2. `src/components/MetallicWordmark.jsx` + its CSS — the protected MAURINEX wordmark.
3. `netlify/functions/*` + `public/mx-control/*` — licensing, SMS payments, support, env vault, multi-project DB access.

Everything else in `src/` is presentation and can be replaced without loss.

---

## 1. Existing repository architecture

### 1.1 Repository tree (tracked source only)

```text
Maurinex Web/
├─ index.html                    # SPA entry, SEO meta, Google Fonts preload
├─ vite.config.js                # React plugin, manualChunks, SPA fallback
├─ netlify.toml                  # build: npm ci && npm run build → publish dist/
├─ package.json                  # react, react-dom, three, pg ; vite, plugin-react
├─ public/
│  ├─ robots.txt
│  ├─ assets/img/                # logo.png, logo.webp, logo-nav.webp, *.jfif
│  └─ mx-control/                # ← the entire admin panel (static)
│     ├─ index.html              (15.9 KB)
│     ├─ mx-control.css          (23.7 KB)
│     ├─ mx-control.js           (49.5 KB)
│     └─ assets/maurinex-logo.jpeg
├─ netlify/functions/            # ← the entire backend (CommonJS)
│  ├─ _mx_ably.cjs   _mx_auth.cjs   _mx_db.cjs
│  ├─ _mx_http.cjs   _mx_projects_config.cjs
│  ├─ mx_ably_token.cjs         mx_auth_callback.cjs  mx_auth_logout.cjs
│  ├─ mx_auth_me.cjs            mx_auth_start.cjs     mx_db_diag.cjs
│  ├─ mx_env_secrets.cjs        mx_license_action.cjs mx_licenses.cjs
│  ├─ mx_maurair_sms.cjs        mx_project_detail.cjs  mx_projects.cjs
│  └─ mx_support.cjs            mx_table.cjs
├─ src/
│  ├─ main.jsx                   # font-load gate + React root
│  ├─ App.jsx                    (34 KB) router, navbar, home, footer
│  ├─ index.css                  (109 KB / 3,884 lines) — ALL desktop styling
│  ├─ mobile.css                 (38 KB / 1,937 lines)  — ALL mobile styling
│  ├─ i18n.jsx                   (51 KB / 871 lines)    — 4 languages, ~174 keys
│  ├─ data/services.js           (8.1 KB) ← SERVICE SOURCE OF TRUTH
│  ├─ components/
│  │  ├─ MetallicWordmark.jsx    ← PROTECTED WORDMARK
│  │  ├─ HeroBackground.jsx      (Three.js, lazy, desktop only)
│  │  ├─ ServicesPortal.jsx      (31 KB) service carousel + overlay
│  │  ├─ HudButton.jsx, LazyBackground.jsx
│  │  └─ MobileNav.jsx + MobileNav.css (bottom tab bar)
│  ├─ WorkPage.jsx               (19.5 KB) portfolio + embedded PROJECTS data
│  ├─ MobileServicesPage.jsx     (9.7 KB)
│  ├─ MobileAboutPage.jsx        (3.6 KB)
│  ├─ MobileHowWorkPage.jsx      (1.7 KB)
│  ├─ ContactPage.jsx            (11.8 KB) mailto / WhatsApp composer
│  ├─ PrivacyPage.jsx, TermsPage.jsx
│  ├─ dominion_card_full_power.html  (12 KB, orphaned experiment, 0 references)
│  └─ assets/img/services/…      # 9.6 MB total, incl. `old/` 7.25 MB (unused)
├─ docs/                         # created by this report
├─ Photos to work on/            # 1.4 MB raw source photos (unused at runtime)
├─ lightouse report.json         # 454 KB Lighthouse artifact (not app code)
├─ PRODUCT_DISCOVERY.md          # Q&A protocol doc (untracked)
├─ THINGS TO DO .txt             # perf/UX notes
└─ dist/                         # build output — BUT 20 files are tracked in git
```

### 1.2 Runtime entry points

- **Web:** `index.html` → `src/main.jsx` → `App.jsx`. No router library. Hand-rolled routing on `window.location.pathname` + `popstate` + `history.pushState`, with `netlify.toml` SPA redirect `/* → /index.html`.
- **Admin:** `/mx-control` → static `public/mx-control/index.html` (redirect rule 301 → `/mx-control/`, then `200` fallback).
- **API:** `/.netlify/functions/<name>` (Netlify Functions, Node 18 per `netlify.toml`).

### 1.3 Routes

| Path | Rendered component | Notes |
|---|---|---|
| `/` | `HomeView` | desktop + mobile branches; desktop loads Three.js hero and `ServicesPortal` |
| `/about` | `MobileAboutPage` | **served on desktop too** |
| `/services` | `MobileServicesPage` | **served on desktop too** |
| `/how` | `MobileHowWorkPage` | **served on desktop too** |
| `/work` | `WorkPage` | 5 case-study cards |
| `/contact` | `ContactPage` | no backend; builds `mailto:` and `wa.me` links |
| `/legal/privacy`, `/legal/terms` | `PrivacyPage`, `TermsPage` | static prose |

> Finding: `RouteView` does not branch on device. The `Mobile*` pages are the *only* implementation for `/about`, `/services`, `/how`. The desktop equivalents are the home-page sections (`#about`, `ServicesPortal`, `#how`) only. Any new IA must decide whether those routes stay mobile-styled or get real desktop layouts.

### 1.4 Dependencies

Runtime: `react`, `react-dom`, `three`, `pg`.
Build: `vite`, `@vitejs/plugin-react`, `cwebp-bin` (manual asset conversion helper; not invoked by any script).

No router, no state library, no UI kit, no test runner, no linter, no TypeScript, no CI config.

### 1.5 Repo hygiene findings

- `dist/` is in `.gitignore` **but 20 built files are already tracked**, so they keep being committed. Should be `git rm -r --cached dist`.
- `PRODUCT_DISCOVERY.md` is untracked.
- `lightouse report.json` (454 KB) and `IMPORTANT SESSION CODE WITH CODEX.txt` are working artifacts, not product code.
- `src/assets/img/services/old/` (7.25 MB) is referenced by nothing.
- `src/dominion_card_full_power.html` is an orphaned HTML/CSS experiment.
- No license file, no README.

---

## 2. What can be safely discarded

**Safe to delete/move out** (verified zero references):

| Item | Size | Why safe |
|---|---|---|
| `src/assets/img/services/old/*` | 7.25 MB | 0 references; superseded by `.webp` siblings |
| `src/assets/img/services/ChatGPT Image May 21, 2026, 11_01_04 PM.png` | 1.75 MB | 0 references |
| `public/assets/img/logo.png` | 149 KB | 0 references (`logo-nav.webp` is the one used) |
| `public/assets/img/logo.webp` | 22 KB | 0 references |
| `public/assets/img/Sophisticated Matte Black … .jfif` | 46 KB | 0 references |
| `src/dominion_card_full_power.html` | 12 KB | orphaned |
| `Photos to work on/*` | 1.4 MB | source photography, never shipped |
| `lightouse report.json` | 454 KB | archived artifact |
| tracked files in `dist/` | — | rebuild artifact |

**Replaceable (delete after extraction, do not port):**

- `src/index.css` — 3,884 lines of desktop visual system (tokens, hero, services carousel, work cards, footer, contact, HUD button, skeleton/glow/filter machinery). Extract `:root` tokens + the wordmark block first.
- `src/mobile.css` — 1,937 lines, same rationale, except its wordmark overrides.
- `src/components/HeroBackground.jsx` — Three.js scene; a visual asset, not logic.
- `src/components/HudButton.jsx`, `MobileNav.jsx`, `ServicesPortal.jsx`, `MobileServicesPage.jsx`, `WorkPage.jsx`, `ContactPage.jsx`, `MobileAboutPage.jsx`, `MobileHowWorkPage.jsx`, `PrivacyPage.jsx`, `TermsPage.jsx`, `src/App.jsx` — all layout/presentation. **Their data and copy must be lifted out first** (see §5).
- `src/main.jsx` skeleton/font gate and `vite.config.js` `manualChunks` — performance tuning for the old bundle, meaningless after the reset.

**Do not discard:** `src/data/services.js`, `src/i18n.jsx`, `src/assets/img/services/*.webp|jpeg` (the 5 service images + 4 product icons), `public/mx-control/**`, `netlify/**`, `netlify.toml`, the env-var contract, `robots.txt`, the SEO block in `index.html`.

---

## 3. What must be preserved

### 3.1 Business/brand assets

- 5 service categories, 11 tiers, prices, deliverables → `src/data/services.js`.
- 5 portfolio projects (name, type, year, stack, description, URL, accent colour) → embedded `PROJECTS` array, `src/WorkPage.jsx:11-82`.
- Company facts: founder name, Port-au-Prince location, "Est. 2023", 10+ projects / 3 years / 1:1 access stats, WhatsApp `+509 46 05 6792`, `maurinexus.contact@gmail.com`, Instagram `@maurinex`, Facebook page ID.
- 174 translation keys × 4 languages (EN/FR/ES/HT) → `src/i18n.jsx`.
- Brand palette tokens (`--gold #FFD700`, `--crimson #991b1b`, near-black scale) and font stack: Josefin Sans (display), Cormorant Garamond (serif), Barlow Condensed (UI) — all from Google Fonts.

### 3.2 Functional assets

| Asset | Location | Classification |
|---|---|---|
| Admin auth (Google OAuth + HMAC cookie, single-admin allowlist) | `_mx_auth.cjs`, `mx_auth_start/callback/me/logout.cjs` | **Reusable as-is** |
| Central DB pool | `_mx_db.cjs` (`MAURINEX_PANEL_DB`) | Reusable |
| HTTP helpers | `_mx_http.cjs` | Reusable |
| Multi-project DB router | `_mx_projects_config.cjs` | Reusable, needs extending |
| Licensing (issue/toggle/extend/revoke/edit, `MAUR-XXXX-XXXX`) | `mx_licenses.cjs`, `mx_license_action.cjs` | Reusable — core IP |
| License overview aggregator | `mx_projects.cjs` | Reusable **but currently unreferenced by the UI** |
| Deep project inspection | `mx_project_detail.cjs` | Reusable |
| Raw table browser | `mx_table.cjs` | Reusable, high blast radius |
| SMS payment ingestion → auto license | `mx_maurair_sms.cjs` | Reusable — core IP |
| Support tickets + realtime | `mx_support.cjs` + `_mx_ably.cjs` | Reusable |
| Ably token vending (HMAC) | `mx_ably_token.cjs` | Reusable |
| Env secret vault (CRUD) | `mx_env_secrets.cjs` | Reusable — see risk R6 |
| DB diagnostics | `mx_db_diag.cjs` | **Unreferenced — needs verification** |
| Admin UI (5 views) | `public/mx-control/*` | **Adaptable** — logic reusable, visual layer replaceable |
| i18n system | `src/i18n.jsx` | Reusable |
| Lazy background/image loading hooks | `LazyBackground.jsx`, `useLazyBg` in `App.jsx` | Reusable utility |
| Contact composer (mailto + WhatsApp + clipboard) | `ContactPage.jsx` | Adaptable — no backend, rebuild UI |
| CRT-ish HUD button | `HudButton.jsx` | Obsolete visually, harmless |

### 3.3 Environment-variable contract (names only — no values copied)

| Var | Used by | Purpose |
|---|---|---|
| `MAURINEX_PANEL_DB` | `_mx_db`, licenses, projects | Central license/panel DB |
| `MAURAIR_SITE_DB_URL` | support, SMS, table, project detail | MaurAIR app DB |
| `MAURICELLE_DATABASE_URL` *(fallbacks: `DATABASE_URL`, `VCM_DATABASE_URL`)* | licenses, table, detail | MauricElle / VCM |
| `MMR_DB_URL` *(fallbacks: `DB_URL`, `MMR_DATABASE_URL`)* | licenses, table, detail | MMR users/auth/profile |
| `SMS_DB_URL` | SMS payments, table | SMS receipt DB |
| `ENV_SECRETS` | `mx_env_secrets` | Env vault DB |
| `MX_CONTROL_ADMIN_EMAIL` | `_mx_auth` | Single allowed admin |
| `MX_CONTROL_JWT_SECRET` | `_mx_auth` | Cookie HMAC key |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | auth start/callback | Google OAuth |
| `ABLY_API_KEY` *(or `ABLY_KEY_NAME` + `ABLY_KEY_SECRET`)* | `_mx_ably` | Realtime |
| `NODE_VERSION` | build | Node 18 |

Notes:
- All five project databases are **Neon Postgres** (us-east-1, pooled endpoints). Access is plain `pg` with `ssl: { rejectUnauthorized: false }` — no Neon SDK, no ORM.
- In the **dev Netlify context** there is no `ABLY_API_KEY`, no `DATABASE_URL`, no `DB_URL`. The config layer falls back correctly for DBs; Ably has no fallback, so realtime silently degrades to the 10-second support poller. Verify production before assuming realtime works.

---

## 4. The MAURINEX wordmark — exact implementation and dependencies

**This is text rendered with CSS gradients, not an SVG, not an image, not a font ligature.** There is no other implementation in the repo. `mx-lambda-svg` / `.mx-lambda-container` in `src/index.css:838-845` are **dead code from an earlier SVG approach — do not mistake them for the real thing.**

### 4.1 The component

`src/components/MetallicWordmark.jsx` (complete, 19 lines):

```jsx
import React from 'react';

export default function MetallicWordmark({ size = 'hero' }) {
  const cls = size === 'nav'    ? 'metallic-wordmark mx-nav'
            : size === 'footer' ? 'metallic-wordmark mx-footer'
            : 'h1-brand metallic-wordmark';
  return (
    <span className={cls} aria-hidden="true">
      <span className="mx-letter mx-gold q-font"><span className="mx-fill">M</span></span>
      <span className="mx-letter mx-crimson mx-flipped-a q-font"><span className="mx-fill">Λ</span></span>
      <span className="mx-letter mx-gold a-font"><span className="mx-fill">U</span></span>
      <span className="mx-letter mx-gold a-font"><span className="mx-fill">R</span></span>
      <span className="mx-letter mx-crimson o-font"><span className="mx-fill">I</span></span>
      <span className="mx-letter mx-gold a-font"><span className="mx-fill">N</span></span>
      <span className="mx-letter mx-gold a-font"><span className="mx-fill">E</span></span>
      <span className="mx-letter mx-gold o-font"><span className="mx-fill">X</span></span>
    </span>
  );
}
```

Key mechanics that must be copied **verbatim**:
- Seven gold letters (`M U R N E X`), two crimson (`Λ`, `I`).
- The "A" is the **Greek capital lambda `Λ`** (U+039B), not a transformed A. `mx-flipped-a` only sets `display:inline-flex; align-items:baseline; transform:translateY(0)`.
- The whole wordmark is `aria-hidden="true"`; accessibility comes from the parent (`<h1 aria-label="Maurinex">`, or the `.navBrand` link's `img alt="Maurinex"`). Keep that pattern.
- Three letter-class names (`q-font`, `a-font`, `o-font`) exist but resolve to the **same rule** — they are vestigial selectors.

### 4.2 Required CSS — `src/index.css`

| Lines | Rule | Role |
|---|---|---|
| 721-725 | `.h1-brand` | `inline-flex`, `baseline`, `gap: 0` |
| 727-732 | `.metallic-wordmark` | `font-size: clamp(32px, 7vw, 88px)`, `line-height .9`, **`letter-spacing: 55px`**, `padding-left: 55px` |
| 734 | `.mx-letter` | `inline-block` (needed for `::after` overlays) |
| 736-741 | `.mx-fill` | `background-clip: text` + transparent text fill |
| 744-766 | `.mx-gold .mx-fill` | 2-layer gradient: white sweep + 7-stop gold ramp; `background-size: 250vw 100%, 100% 100%`; **`background-attachment: fixed, scroll`**; `animation: mx-ray 6s` ; gold `drop-shadow` |
| 769-781 | `.mx-crimson .mx-fill` | static 7-stop red ramp + red `drop-shadow`; **never animates** |
| 783-787 | `@keyframes mx-ray` | translates the shared sweep `-250vw → 250vw` at 0-55 %, holds at 100 % |
| 789-804 | `.mx-nav` / `.mx-footer` | 18 px / 4 px tracking; 22 px / 5 px tracking |
| 806-827 | nav/footer fill overrides | re-declare clip + gold/crimson gradients at small sizes |
| 828-830 | `.q-font, .a-font, .o-font` | `font-family: var(--ff-display); font-weight: 700` |
| 833-837 | `.mx-flipped-a` | baseline alignment |
| 838-845 | `.mx-lambda-container` / `.mx-lambda-svg` | **dead legacy code** |

Page-specific variant — `src/index.css:1964-2031` (only applies inside the Media Management service card):
- `.svcCardTitleSplit .metallic-wordmark.mx-nav` → 36 px / 4 px
- hotter gold ramp + amber `drop-shadow` + `text-shadow`
- hotter crimson ramp
- `.mx-letter::after` glow layer, `.mx-crimson::after` radial flare, `animation: mx-crimson-flare 2.4s`

### 4.3 Required CSS — `src/mobile.css`

| Lines | Rule | Effect |
|---|---|---|
| 41-45 | `.mx-nav` | 18 px / 4 px (mobile navbar) |
| 435-439 | `.h1-brand.metallic-wordmark` | 42 px, tracking **9 px**, padding 9 px |
| 459-464 | `.h1-brand .mx-fill, .mx-nav .mx-fill` | `animation: none; background-attachment: scroll; filter: none` — **kills the sweep and the glow on mobile** (performance) |
| 955-960 | `.svcCardTitleSplit .metallic-wordmark.mx-nav` | 21 px / 1 px |
| 1895-1899 | `.h1-brand.metallic-wordmark` (≤380 px) | 34 px / 7 px |

### 4.4 Full dependency graph

```text
MetallicWordmark.jsx
├─ class contract: .h1-brand | .mx-nav | .mx-footer  +  .metallic-wordmark
├─ .mx-letter / .mx-fill / .mx-gold / .mx-crimson / .mx-flipped-a
├─ .q-font / .a-font / .o-font  →  var(--ff-display)
├─ @keyframes mx-ray, mx-crimson-flare
├─ :root tokens: --ff-display: 'Josefin Sans', sans-serif   (src/index.css:21)
├─ global font load: Josefin Sans 300/400/600             (index.html:24-35)
├─ forced import order: index.css THEN mobile.css          (src/main.jsx:4-5)
├─ consumers:
│   ├─ src/App.jsx:283   nav          (<span className="navBrandText">)
│   ├─ src/App.jsx:541   hero         (<h1 className="heroTitle" aria-label="Maurinex">)
│   ├─ src/App.jsx:709   footer
│   ├─ src/MobileServicesPage.jsx:168  service card title
│   └─ src/components/ServicesPortal.jsx:511  service card title
└─ outside this component:
    ├─ src/App.jsx:282  pairs the nav wordmark with <img src="/assets/img/logo-nav.webp">
    └─ public/mx-control/* uses its own plain-text "MAURINEX" + JPEG logo — NOT this wordmark
```

### 4.5 Extraction guidance (Phase 2)

1. Copy `MetallicWordmark.jsx` byte-for-byte into `packages/brand/src/MetallicWordmark.jsx`.
2. Copy the CSS blocks **as a single contiguous file** (`brand-wordmark.css`) in this order: tokens → base → gold → crimson → keyframes → nav/footer → mobile overrides → service-card variant. Do not "clean up" the duplicated nav/footer gradient declarations; they are load-bearing for small sizes.
3. Keep `background-attachment: fixed` on desktop and the mobile `scroll` override. The `250vw` sweep is intentionally viewport-wide, so it must not be placed inside a `transform`/`filter`/`contain` ancestor — that is exactly why the service-card variant re-declares it.
4. Do **not** convert to SVG, canvas, an image, or a webfont. That would be a redesign, which is explicitly forbidden.
5. Add a visual regression check: render `hero`/`nav`/`footer` at 1440 px, 768 px, 380 px and compare against screenshots of the current build before any other layout work lands.
6. MX Control should keep/port its own plain-text label until a brand decision is made; do not inside-out replace the canonical component.

Confidence: **high.** Component, all CSS rules, all consumers, and the font/token dependencies were traced. No hidden implementation exists elsewhere in the repo.

---

## 5. Service definitions and their source files

**Single source: `src/data/services.js`** (223 lines). Consumed by `ServicesPortal.jsx` (desktop carousel + overlay) and `MobileServicesPage.jsx` (mobile list + tiers). Images imported from `src/assets/img/services/`.

| id | Title | Tagline | Tiers | Prices |
|---|---|---|---|---|
| `web` | Web & Identity | Built to reflect your identity | Brand Foundation · Web + Identity · Full Platform | $80 · $200 · $150/mo |
| `video` | Video Editing | Your Vision, Our Precision. | Starter Pack · Premium Pack | $150–225 · $2,400/mo |
| `media-management` | MAURINEX MEDIA SETUP | Architecting Your Digital Presence. | Entry · Standard · Advanced | $65/d · $1,200/mo · $2.5k+/mo |
| `stream` | Streaming Setup | Go Live with Distinction. | Solo Stream · Full Broadcast | $50/d · $75/d |
| `tech` | Tech Support | We Solve It Before It Stops. | Full System Checkup | from $50 |

Tier schema: `{ name, price, priceRange, desc, inheritLabel?, features[], highlight?, phoenix? }`. `phoenix` drives the "burn" visual treatment on the Media Management card.

**Gaps to resolve (data, not design):**
- Tier labels are not fully translated — only category title/tagline come from `i18n.jsx` (`svc.web.title` etc.). Tier names, prices, and features are English-only. Prices are also hard-coded strings, not structured numbers, so no currency/locale handling exists.
- `phoenix` and `highlight` are presentation flags embedded in business data. When extracting to `packages/services`, keep them but mark them as presentation hints.
- Product/case-study data (`PROJECTS`) is trapped inside `src/WorkPage.jsx` and should become `packages/services/projects.js`.

---

## 6. MX Control capabilities

Static SPA at `/mx-control` (no framework). Loads session from `mx_auth_me`, hard-gates on missing session, renders five views.

1. **Licenses** — per-project table (all 5 projects), create key (email optional, 7-day → 100-year durations, plan label, notes, auto-generated or manual `MAUR-XXXX-XXXX`), metrics (total / active / unassigned / expired), search, status filter (active/paused/revoked/expired), 7 sort modes, copy-all JSON, per-row toggle / extend / revoke / edit. Central DB table `license_keys`.
2. **Payments** — MaurAIR SMS receipt pipeline: payment-rule CRUD (provider, label, amount, min/max, crypto flag, asset, days, status), load/process receipts, review queue, delete receipt, processing log. Writes `sms_payments` in the SMS DB and issues licenses into the MaurAIR DB.
3. **Database** — project picker + table picker, shows DB host/database, columns, row count, and first 100 rows of any `public` table in any configured project DB (`mx_table.cjs`).
4. **Support** — ticket list, thread view with avatars, reply, typing indicator, close ticket. Realtime via Ably channel `admin:support` and `ticket:<id>`; 10 s polling fallback. Tables: `support_tickets`, `support_messages`, `support_typing`.
5. **Settings** — env vault grouped by project: list key name / origin / value, create, update (origin + value), delete, reveal, copy. Values are stored **and transmitted in plaintext** (`env_secrets.secret_value`).

Session: "Continue with Google" → `mx_auth_start` → Google → `mx_auth_callback` → HMAC-signed HttpOnly cookie (`mx_control_session`, 7 days, `Secure`, `SameSite=Lax`, `Path=/`), allow-listed to one admin email. Sign-out clears the cookie.

---

## 7. Backend and database architecture

### 7.1 Topology

```text
Browser
 ├─ (public site) ── static SPA
 └─ (admin) ────────/.netlify/functions/*
                        │
        ┌───────────────┼───────────────────────────────┐
        │               │                               │
  MAURINEX_PANEL_DB  MAURAIR_SITE_DB_URL   SMS_DB_URL / ENV_SECRETS
  license_keys       support_* / users     sms_payments / env_*
                     payment_rules?          env_projects, env_secrets
                     │
        MAURICELLE_DATABASE_URL, MMR_DB_URL  ← read-only table browsing / detail
        │
        └── Ably (REST publish + token vending) ← realtime support
```

- **14 HTTP endpoints + 5 private helpers.** Helpers live *inside* the functions directory, so Netlify may publish them as callable routes too — `_mx_ably.cjs` even exports a `handler` that advertises itself as callable. Verify and harden.
- **Unreferenced by the UI:** `mx_projects.cjs` (license overview aggregator) and `mx_db_diag.cjs`. Purpose is evident from code, but confirm they are not consumed by an external caller before touching them.
- Every function re-implements its own `pg.Pool` with `ssl: { rejectUnauthorized: false }`. No shared pool module, no connection retry, no migrations runner (only the two `ensureSchema` calls in `mx_support` / `mx_maurair_sms`).
- No rate limiting, no CORS policy, no request-size limits, no audit log.

### 7.2 Known tables

`license_keys` (central), `users`, `support_tickets`, `support_messages`, `support_typing`, `sms_payments`, `payment_rules`, `env_projects`, `env_secrets`, `migration_runs`. Plus arbitrary tables discovered at runtime in each project DB.

---

## 8. Proposed monorepo structure

### 8.1 Recommended shape

```text
maurinex/
├─ apps/
│  ├─ web/                    # the public website (Vite + React) — visual reset happens here
│  │  ├─ index.html
│  │  ├─ vite.config.js
│  │  ├─ public/
│  │  └─ src/                 # new design system + new pages
│  ├─ mx-control/             # admin panel (static, own entry)
│  │  ├─ index.html
│  │  ├─ src/{panel.js,panel.css}
│  │  └─ assets/
│  └─ mobile/                 # Expo app (new; may seed from ../VCM App)
├─ packages/
│  ├─ brand/                  # MetallicWordmark + wordmark CSS + palette + fonts
│  ├─ services/               # services.js, tiers, PROJECTS, presentation hints
│  ├─ i18n/                   # STRINGS + provider + useT
│  ├─ types/                  # JSDoc/TS shapes for license, tier, ticket, project
│  ├─ validation/             # email/phone/code validators shared by web+app+functions
│  └─ ui/                     # (later) new design-system components
├─ netlify/
│  └─ functions/              # unchanged — must stay under netlify/ at the repo root
├─ docs/
├─ assets/                    # source photography, brand exports (not shipped)
├─ netlify.toml
├─ package.json               # workspaces + root scripts
└─ README.md
```

### 8.2 Why this shape

- **Netlify constrains the layout.** `netlify/functions` and `netlify.toml` must remain at the deploy root. Keeping them where they are avoids re-bundling risk and preserves relative `require('./_mx_*.cjs')` paths.
- **MX Control is currently static and lives inside the website's `public/`.** Two viable paths:
  - **(A) Recommended now:** `apps/mx-control/` as its own source folder, built/copied into `apps/web/public/mx-control/` at build time. One Netlify site, zero cookie/domain changes, zero auth risk.
  - **(B) Later:** deploy as `mx.maurinex.com`. Cleaner separation, but the session cookie is `Path=/` without `Domain`, so it would not be shared; you would need `Domain=.maurinex.com` (or accept a separate login) — an explicit auth change requiring your approval.
- **Expo cannot ship through this Netlify build.** It needs EAS. Monorepo is fine; keep it out of the web build graph entirely.
- **Packages are plain source, not pre-built.** With Vite + Metro in the same workspace, ship TypeScript/ESM source and let each bundler transpile. Avoid a `tsc` build step inside packages (Metro + pnpm/workspaces hoisting is the usual failure point).

### 8.3 Migration requirements before moving anything

1. Root `package.json` → npm workspaces (`apps/*`, `packages/*`); keep a root `dev`/`build` that delegates to `apps/web`.
2. `netlify.toml` → `publish = "apps/web/dist"`; keep `command` building the web workspace. Netlify `base` may be needed depending on deploy settings.
3. Vite `root`/`publicDir` must be adjusted to `apps/web`; asset URLs are root-absolute (`/assets/...`) and are served from `public/`, so they keep working — verify after the move.
4. Keep CSS import order (`index.css` → `mobile.css` → wordmark package) or the wordmark will visually regress.
5. `dist/` untracked and rebuilt.
6. Document env vars in `docs/env.md` by name only.

---

## 9. Migration risks and dependencies

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| R1 | **Wordmark regression** during CSS reorganisation (cascade, `background-attachment: fixed`, forced mobile overrides) | Brand damage, the one explicitly protected asset | Extract first, add screenshot diffs at 1440/768/380, port nothing else until parity is proven |
| R2 | SPA catch-all `/* → /index.html` swallows `/mx-control/*` if rule order or build output changes | Admin panel 404s in production | Keep `/mx-control/*` redirect above the catch-all; add a deploy smoke test for `/mx-control/`, `/.netlify/functions/mx_auth_me` |
| R3 | Moving `netlify/functions` breaks `require('./_mx_*.cjs')` resolution or Netlify's zero-config directory detection | Complete admin outage | Leave functions in place for Phase 4-6; if moved, move the whole directory atomically and test each endpoint |
| R4 | Auth cookie is `Path=/`, `Secure`, `SameSite=Lax`, no `Domain` | Any move to a subdomain forces re-login / cookie redesign | Keep admin same-origin until you approve an auth change |
| R5 | Single-admin allowlist (`MX_CONTROL_ADMIN_EMAIL`) is not a customer identity system | Cannot be reused for the Expo app's accounts | Build customer auth separately; do not widen the admin allowlist |
| R6 | **Env vault returns plaintext secrets to the browser** and stores them unencrypted; the panel has Reveal/Copy buttons | One compromised admin session = every project's credentials | Out of scope for the visual reset, but must be tracked; propose encryption-at-rest + masked responses as a follow-up |
| R7 | `mx_table` exposes the first 100 rows of any table in any project DB | Same blast radius as R6, read-only | Acceptable for an owner-only tool; add an allowlist/audit later |
| R8 | Helper modules (`_mx_*.cjs`) sit in the functions dir and may be published as endpoints | Unintended attack surface; `_mx_ably` has a callable handler | Verify deployed routes; make helpers non-callable |
| R9 | No shared DB pool / no migrations runner / `rejectUnauthorized:false` | Consistency risk when adding the mobile backend | Keep existing functions untouched; add migrations only for new schemas |
| R10 | Tier/service copy is English-only inside `services.js`; prices are strings | Multilingual app/web inconsistency | Move tiers into the i18n model in Phase 2 (additive) |
| R11 | No tests, no lint, no CI | The reset cannot be verified automatically | Add build + wordmark screenshot check + endpoint smoke test before Phase 4 |
| R12 | Expo app source lives outside this repo (`VCM App`) with its own Express/JWT backend | Risk of two divergent backends | Decide explicitly: extract/adapt VCM, or greenfield Expo against the existing Netlify API |
| R13 | `dist/` tracked in git | Merge noise, stale artifacts | Untrack, add a clean build step |
| R14 | `/about`, `/services`, `/how` are mobile-only implementations served to desktop | IA inconsistency carried into the "new" site by accident | Decide per route in the new sitemap before building |

---

## 10. Recommended execution sequence

**Phase 0 — Checkpoint (now, before anything)**
- `git tag pre-reset-2026-12-08` on `main`; create `reset/visual-v2` branch.
- Commit this report + `PRODUCT_DISCOVERY.md`.
- Baseline artifacts: screenshots of every route at 1440/768/380, `npm run build` output, one post-deploy smoke test list.

**Phase 1 — Preservation (additive only, `main` keeps working)**
- `packages/brand`: wordmark component + CSS + tokens; add screenshot parity test.
- `packages/services`: extract `SERVICES`, `PROJECTS`, company facts.
- `packages/i18n`: extract `STRINGS`, provider, `useT`; keep API identical.
- `docs/`: env contract, backend endpoint map, DB ownership map, MX Control feature list.

**Phase 2 — Workspace scaffold (still no visual change)**
- Add npm workspaces, create `apps/web` by moving `index.html`, `vite.config.js`, `src/`, `public/` unchanged.
- Point `netlify.toml` at `apps/web/dist`. Keep `netlify/functions` at root.
- Verify: identical build, identical screenshots, all endpoints reachable.

**Phase 3 — MX Control isolation**
- Move `public/mx-control` → `apps/mx-control`, copy into web `public/` at build time. No auth/domain change.
- Optional later: subdomain (needs your approval, see R4).

**Phase 4 — Controlled visual reset (needs your approval)**
- New design system in `packages/ui`; new page layouts; new routes; delete old `index.css`/`mobile.css` and obsolete components.
- Wordmark imported from `packages/brand` untouched.

**Phase 5 — Expo app**
- Decide VCM-adapt vs greenfield. Scaffold `apps/mobile`. Share `brand`, `services`, `i18n`, `types`, `validation`.
- Customer auth designed fresh against the existing API (never the admin model).

**Phase 6 — Backend hardening (separate track, not part of the reset)**
- R6/R7/R8/R9 items: helper exposure, secret encryption, migrations, shared pool.

---

## Open decisions needed before Phase 4

1. **Scope of the nuke:** replace page-by-page inside `apps/web`, or start a fresh Vite app and port only the services/i18n/brand pages in?
2. **Mobile app origin:** adapt `C:\MAURINEX\Maurinex Projects\VCM App` (Expo 56, React 19, Express + JWT, its own auth) or greenfield Expo against the Netlify API?
3. **MX Control hosting:** stay at `maurinex.com/mx-control` (recommended, zero auth change) or move to a subdomain (auth change required)?
4. **Backend location:** keep Netlify Functions as-is through the reset (recommended), or plan an extraction into `backend/` as a separate deployable?
5. **Routes `/about`, `/services`, `/how`:** do they get real desktop layouts in v2, or fold into the home page?
6. **Tier copy:** do we translate service tiers/features into EN/FR/ES/HT now, or defer?

No destructive work has been performed. Awaiting approval to proceed to Phase 1.
