# Maurinex Customer App (Expo) — not started

**Status:** greenfield, Phase E. No code, no dependencies, no backend contract yet.
This folder exists so the monorepo shape is honest about what is planned.

## Decision (locked)

Build a **new** Expo app around the customer-facing vision: accounts, service
requests, project management, communication, support, ecosystem access.

The existing `C:\MAURINEX\Maurinex Projects\VCM App` was inspected for **patterns
only**, not architecture:

| Seen in VCM App | Reusable idea | Not reusable |
|---|---|---|
| `src/api.ts` | `SecureStore` token + typed `request()` wrapper pattern | Render/Fly base URL, `vcm_token` key |
| `src/theme.ts` | theme-token *shape* (bg/surface/ink/accent/state colours) | the four VCM themes and their palette |
| `src/navigation.ts` | tab + stack organisation | VCM screens |
| `src/screens/*` | screen-level loading/error habits | reading app IA |
| `server.js` | endpoint naming habits (`/api/auth/*`, `/api/progress`) | the whole Express/JWT backend |

## Non-negotiable

The Netlify Functions in this repo are an **administrative** API (single Google
allowlist, plaintext secrets, raw table dumps). They must not become the customer
API by accident. See `docs/architecture/RESET-ARCHITECTURE.md` §5.

## Why this folder has no package.json yet

`apps/web` runs React 18; Expo requires React 19 + react-native. Installing both in
one root `node_modules` creates duplicate-React failures. This app gets its own
isolated install when Phase E starts. Root scripts are unaffected.

## Shared code it will consume

- `@mx/brand` — wordmark, tokens (mobile variant may need a native-safe port; do not fork the CSS blindly)
- `@mx/services` — services, tiers, projects, company facts
- `@mx/i18n` — the same strings, EN/FR/ES/HT
