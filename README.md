# Maurinex

The Maurinex platform: public website, customer app, MX Control, and the shared backend.

## Layout

```text
apps/
  web/         public website — Vite + React (fresh build, in progress)
  mobile/      customer app — Expo (greenfield, not started)
packages/
  brand/       protected MAURINEX wordmark + brand tokens
  services/    service catalogue, tier pricing, projects, company facts
  i18n/        EN / FR strings
netlify/
  functions/   existing backend — licensing, payments, support, env vault
docs/
  discovery/   Phase 1 repository report
  architecture/reset decisions and phase plan
assets/        source photography (not shipped)
```

`apps/web/public/mx-control/` is the MX Control admin panel. It is a standalone
static app served same-origin at `/mx-control`. It is not part of the React build.

## Commands

```bash
npm install
npm run dev       # http://localhost:5173 — website (and /mx-control/)
npm run build     # builds to ./dist (what Netlify publishes)
npm run preview
```

Netlify deploys `dist/` and `netlify/functions/`. **Do not change `publish`.**

## Where things live

| I want to change… | Go to |
|---|---|
| service names, prices, deliverables | `packages/services/src/services.js` |
| portfolio case studies | `packages/services/src/projects.js` |
| contact details, founder facts | `packages/services/src/company.js` |
| a translation | `packages/i18n/src/index.jsx` |
| the wordmark | `packages/brand/src/` — **read the README first** |
| the admin panel | `apps/web/public/mx-control/` |
| a backend endpoint | `netlify/functions/` |

## Temporarily hiding the home Work section

Work is hidden, not deleted. To restore it, set `WORK_STAGE_HIDDEN` to `false`
in `apps/web/src/reset/homeStageConfig.js`. That single toggle restores the Work
navigation item, scroll stage, intro frame, progressive reveal animation, and
`/work`/`#work` entry behavior while keeping the existing cards and project data
intact.

## Rules

1. The wordmark is not to be redesigned. See `packages/brand/README.md`.
2. Prices and service promises are business commitments, not copy. Do not reword.
3. The backend, its environment variables and its databases are not part of the
   visual reset. See `docs/architecture/RESET-ARCHITECTURE.md`.
4. Never add a customer-facing endpoint to the admin functions.

## Known state

The legacy pages still live in `apps/web/src` and are being replaced. Until Phase C
completes, `/about`, `/services` and `/how` render mobile-style layouts on desktop.
