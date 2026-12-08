# Maurinex Reset — Architecture (living document)

**Updated:** 2026-12-08
**Supersedes:** the "Proposed monorepo structure" section of `docs/discovery/PHASE-1-DISCOVERY.md`.
**Status:** owner decisions locked. Scaffolding in progress. No visual reset performed yet.

This document records the decisions taken after the Phase 1 report and the structure that follows from them. It is the reference for every later phase.

---

## 1. Locked decisions

| # | Decision | Consequence |
|---|---|---|
| 1 | **Fresh Vite + React app** in `apps/web` | Old layouts/styles are not ported. Only verified assets are imported from `packages/`. |
| 2 | **Greenfield Expo** app in `apps/mobile` | VCM App is inspected for patterns only. No inherited backend. Own dependencies. |
| 3 | **MX Control same-origin** at `/mx-control` | Auth behaviour unchanged; static files stay in the web deployment. |
| 4 | **Netlify Functions untouched** | No file moves, no env changes, no DB changes. Customer API is designed separately. |
| 5 | **Real desktop layouts** for `/about`, `/services`, `/how` | They are first-class IA, not mobile-only pages. |
| 6 | **Translate tiers now** (EN/FR/ES/HT) | Tier names, descriptions, features move into the i18n model. Prices and promises are preserved verbatim. |

### Non-negotiables carried from the brief

- The `MetallicWordmark` implementation is **preserved byte-for-byte**, including CSS behaviour, Josefin Sans dependency and hero/nav/footer variants. It is not redesigned.
- Existing backend, databases, auth and environment contracts are **not modified**.
- The existing website must keep building during the entire reset.

---

## 2. Deploy topology (unchanged)

```text
maurinex.com                      Netlify site "velvety-melba-e9d204"
├─ /                              → apps/web build output (dist/)
├─ /mx-control                    → static panel shipped inside the web build
├─ /.netlify/functions/*          → netlify/functions (untouched)
└─ assets, fonts, robots.txt      → apps/web/public
```

`netlify.toml` is **not modified**:

```toml
[build]
  command = "npm ci && npm run build"
  publish = "dist"
[functions]
  directory = "netlify/functions"
```

The web app is built with Vite root `apps/web` and `build.outDir = "../../dist"`, so the production contract (`publish = "dist"`, `npm ci` at repo root) is byte-for-byte identical to before. No Netlify setting, redirect, function or environment variable changes.

---

## 3. Repository structure

```text
Maurinex Web/                      ← repo root (also the web app's install root)
├─ package.json                    unchanged deps; scripts target apps/web
├─ netlify.toml                    unchanged
├─ netlify/functions/              UNCHANGED — 14 endpoints + 5 helpers
├─ apps/
│  ├─ web/                         the public website (fresh, replaces old UI)
│  │  ├─ index.html
│  │  ├─ vite.config.js
│  │  ├─ public/                   incl. mx-control/ (unchanged, same-origin)
│  │  └─ src/                      new design system + new pages
│  └─ mobile/                      greenfield Expo (Phase 5)
├─ packages/
│  ├─ brand/                       wordmark component + CSS + font tokens
│  ├─ services/                    services, tiers, projects, company facts
│  └─ i18n/                        strings + provider + useT
├─ docs/
│  ├─ discovery/                   Phase 1 report (snapshot)
│  └─ architecture/                this document
└─ assets/                         source photography (not shipped)
```

### 3.1 Deviations from the Phase 1 sketch, and why

**MX Control stays at `apps/web/public/mx-control/`, not `apps/mx-control/`.**
Moving it would require a copy step in the Netlify build command to keep `maurinex.com/mx-control` working — i.e. a production-config change, which this phase forbids. It is already a self-contained app (own HTML/CSS/JS, no framework) that merely ships from the web `public/` directory. It is documented as an independent app and can be promoted to its own workspace later in one deliberate step, with the auth/cookie question answered at the same time.

**No npm workspaces yet.**
`apps/web` uses React 18; Expo requires React 19 and react-native. Hoisting both into one `node_modules` causes duplicate-React failures. Root install stays exactly as it is today (so `npm ci` keeps working), and `apps/mobile` gets its own isolated `npm install` when Phase 5 starts. `packages/*` are consumed as source through Vite `resolve.alias`, so no build step and no publishing is needed.

**`packages/types`, `packages/validation`, `packages/ui` are deferred.**
They are created when there is a real consumer. Empty scaffolding is not architecture.

---

## 4. Preservation map

| Asset | Canonical home | Consumed by |
|---|---|---|
| `MetallicWordmark` component | `packages/brand/src/MetallicWordmark.jsx` | web (hero/nav/footer), mobile (later) |
| Wordmark CSS (base, gold, crimson, keyframes, nav/footer, mobile overrides) | `packages/brand/src/wordmark.css` | web |
| Service-card wordmark treatment (`mx-crimson-flare`, media-management ramps) | `packages/brand/src/wordmark-service-card.css` | preserved as a page treatment, re-attached when the Services page is rebuilt |
| Font/token contract (`--ff-display`, gold/crimson/black scale) | `packages/brand/src/brand-tokens.css` | web, mobile |
| Services + 11 tiers | `packages/services/src/services.js` | web, mobile |
| Portfolio projects | `packages/services/src/projects.js` | web, mobile |
| Company facts (founder, location, contacts, socials) | `packages/services/src/company.js` | web, mobile |
| Translation strings | `packages/i18n/src/index.jsx` (`STRINGS`) | web, mobile |
| Provider + `useT` | `packages/i18n/src/index.jsx` | web, mobile |
| Licensing, SMS, support, env vault, DB browser | `netlify/functions/` | MX Control — untouched |
| MX Control UI | `apps/web/public/mx-control/` | same-origin — untouched |
| Service/product imagery | `packages/services/assets/` | web, mobile |
| Portrait + raw photography | `apps/web/src/assets` / `assets/` | web, source only |

Migration rule: during scaffolding the app keeps working through **one-line re-export shims** at the old import paths. A shim proves the package resolves in both dev and build; it disappears when the old pages are deleted at cutover.

---

## 5. Customer API — separate track (not started)

The existing functions are an **administrative** API. They authenticate exactly one Google account, return plaintext secrets, expose raw table dumps, and have no tenant model. They must not be reused as the app's customer API.

Requirements to design before Phase 5 (no code yet):

1. **Identity:** customer accounts (email + password or OAuth), sessions/tokens independent of `mx_control_session`, per-user data isolation.
2. **Surface:** service requests, project status, messaging, support, invoices — the customer-facing vision.
3. **Hosting:** a separate deployable that cannot read `ENV_SECRETS` or `MAURINEX_PANEL_DB`. The admin panel keeps calling the existing functions.
4. **Compatibility:** the existing customer-facing piece that *is* live today is support chat (`mx_support` against MaurAIR's DB) — decide whether the app reuses that endpoint or gets its own.
5. **Auth separation is explicit:** widening `MX_CONTROL_ADMIN_EMAIL` or the admin cookie contract is forbidden.

---

## 6. Phase plan

| Phase | Content | Gate |
|---|---|---|
| 0 | Checkpoint tag `pre-reset-2026-12-08` | ✅ done |
| A | Move app to `apps/web` unchanged, retarget Vite, keep `publish = dist` | build + `/mx-control` + functions verified |
| B | Extract `packages/{brand,services,i18n}` behind re-export shims | build + visual parity verified |
| C | Fresh visual system, new IA, real desktop `/about`, `/services`, `/how`, full EN/FR/ES/HT service copy | owner review of designs + FR/HT wording (`docs/architecture/PHASE-C-CHECKLIST.md`) |
| D | Remove legacy `index.css`/`mobile.css`/old pages, drop shims | wordmark screenshot parity |
| E | Expo app + customer API design | separate approval |
| F | Backend hardening (secret encryption, helper exposure, migrations) | separate approval |

---

## 7. Acceptance checks for this phase

Run after every step; all must pass before Phase C starts.

1. `npm run build` at repo root produces `dist/` with the same routes.
2. `npm run dev` serves the site and the wordmark renders (gold sweep, crimson `Λ` and `I`).
3. `GET /mx-control/` returns 200 and the panel gate renders.
4. `GET /.netlify/functions/mx_auth_me` returns `401 unauthorized` JSON (not a 404/502).
5. No file under `netlify/` has changed (`git diff --stat pre-reset-2026-12-08 -- netlify`).
6. Root `package.json` dependencies and `package-lock.json` are unchanged (so `npm ci` still resolves).
7. Static MX Control assets are byte-identical to `pre-reset-2026-12-08`
   (`git diff --stat pre-reset-2026-12-08 -- apps/web/public/mx-control`).

**Note on check 4:** an unauthenticated `401` proves the guard is in front of the
handler, not that the backend works. Authenticated and database verification is a
separate task requiring owner credentials — see `docs/architecture/BACKEND-VERIFICATION.md`.
