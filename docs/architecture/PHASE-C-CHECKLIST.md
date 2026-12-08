# Phase C — Reset Checklist

**Status:** not started. Awaiting owner approval.
**Scope:** the new public experience in `apps/web` plus complete service-copy
translation. Backend, databases, auth and `netlify/functions` are **out of scope**
and must not change.

This checklist is the gate for Phase C. Nothing here touches the backend.

---

## 0. Preconditions (all currently met)

- [x] Checkpoint tag `pre-reset-2026-12-08` — last known-good legacy state
- [x] Checkpoint tag `scaffold-2026-12-08` — structure extracted, site still builds
- [x] `npm run build` produces `dist/` at repo root
- [x] `/mx-control/` served same-origin, static assets unchanged
- [x] `netlify/`, `netlify.toml`, `package-lock.json` unmodified since pre-reset
- [ ] Owner approval to begin Phase C

---

## 1. Translation completeness — the hard requirement

Every customer-visible service string must exist in **EN, FR, ES and HT** before
the Services page ships. No language may fall back to English on a production path.

### 1.1 What must be translated

| Group | Count | Keys |
|---|---|---|
| Service category titles | 5 | `svc.<id>.title` |
| Service category taglines | 5 | `svc.<id>.tagline` |
| Tier names | 11 | `svc.<id>.tier.<tier>.name` |
| Tier price labels (Starter / Premium / Entry / Standard / Advanced) | 11 | `svc.<id>.tier.<tier>.price` |
| Tier descriptions | 11 | `svc.<id>.tier.<tier>.desc` |
| Inheritance labels ("Everything in …") | 6 | `svc.<id>.tier.<tier>.inherit` |
| Feature strings | 69 | `svc.<id>.tier.<tier>.f.<n>` |
| **Total** | **118** | |

Counts are derived from `packages/services/src/services.js` (5 categories, 11
tiers, 69 features). They must be re-derived after any data change — do not trust
this table blindly.

### 1.2 What must NOT be translated or altered

These are **business commitments**, not copy. They stay verbatim:

- All monetary values: `$80`, `$200`, `$150/mo`, `$150 – $225`, `$2,400/mo`,
  `$65/d`, `$1,200/mo`, `$2.5k+/mo`, `$50/d`, `$75/d`, `From $50`.
- Numeric limits: `2 streams/week`, `4 streams/week`, `30s – 5m`, `10–15m`,
  `16:9 / 9:16 / 1:1`, `2 final edits`, `3 rounds`, `3 Months`, `30-day`,
  `1 free remote follow-up`, `2+ creators`.
- Product names: MAURINEX, MaurAIR, Maurinex, Restream, Buffer, OBS, Wirecast,
  Instagram, TikTok, Facebook, YouTube, Twitch, X.
- Format names: HEX/RGB/CMYK, PDF, Reels/Shorts.
- The category title `MAURINEX MEDIA SETUP` stays as written (it is a product name,
  not a description). Do not "translate" it into another casing.

### 1.3 Translation rules

1. **Meaning, not literalism.** FR/ES/HT must read as if written in that language,
   while asserting exactly the same deliverable, limit and price.
2. **Never soften or strengthen a promise.** "Uncapped" must not become "very
   generous". "Priority 24/7" must remain 24/7. "Free Trial" must remain free.
3. **No invented deliverables.** If a phrase is ambiguous in English, it stays
   ambiguous in translation and is flagged for owner review — not resolved by
   guessing.
4. **Period and preposition words are localised, amounts are not.** Example:
   `$150/mo` → FR `150 $/mois`, ES `150 $/mes`, HT `150 $ pa mwa`. The amount and
   currency symbol are unchanged; only the period word moves.
   `From $50` → FR `À partir de 50 $`, ES `Desde 50 $`, HT `Soti nan 50 $`.
5. **Orthography.** French uses proper accents and typographic apostrophes; Haitian
   Creole uses the IPAP-style orthography already used in `packages/i18n`
   (`ou`, `ak`, `pou`, `nan`, `yon`). Spanish uses correct accents.
6. **Encoding.** The dictionaries are UTF-8 and are read/written as UTF-8 with no
   BOM. *(Corrected 2026-12-08: an earlier note claimed `index.jsx` contained
   mojibake. It does not — the file was valid UTF-8; the corruption was an artefact
   of a terminal rendering it in a legacy code page. Verified by reading raw bytes
   and asserting code points: `é` is `U+00E9`, not `A©`.)* The guard rejects any
   `U+FFFD` replacement character, so genuine corruption introduced later fails the
   build instead of shipping.

### 1.4 Conditions register

"Conditions" means every string that states a limit, a duration, a revision count
or a billing basis. These are the strings most likely to be damaged in translation,
so they get an explicit pass:

| Tier | Condition strings |
|---|---|
| Web / Brand Foundation | — |
| Web / Web + Identity | — |
| Web / Full Platform | `$150/mo` recurring; "Brand PDF — guidelines + tech handoff" |
| Video / Starter Pack | output 30s–5m · source 10–15m · single format 16:9 · max 2 final edits · flat-rate on footage processed, not used · 2 revision rounds |
| Video / Premium Pack | output 10m–30m · source uncapped · 3 revision rounds · multi-format 16:9/9:16/1:1 |
| Media / Entry | up to 2 streams/week · `$65/d` |
| Media / Standard | up to 4 streams/week · 3 clips per stream · `$1,200/mo` |
| Media / Advanced | uncapped weekly · 3 months MaurAIR trial · 30-day calendar · priority 24/7 · `$2.5k+/mo` |
| Stream / Solo Stream | `$50/d` |
| Stream / Full Broadcast | weekly · 1 month MaurAIR trial · `$75/d` |
| Tech / Full System Checkup | scoped per issue, simple lower / full higher · "from $50" · 1 free follow-up |

Verification for this table is manual and item-by-item. A diff of the English
source against each locale is required in the PR description.

### 1.5 Data model

Implemented as three layers:

| Layer | File | Contains |
|---|---|---|
| Structure | `packages/services/src/catalog.js` | ids, tier order, price ranges, flags, feature counts, inheritance relationships. No copy, no images. |
| Copy | `packages/i18n/src/services.js` | `SERVICE_STRINGS` — all 118 catalogue strings × 4 locales, keyed `svc.<id>.tier<n>.f.<k>`. |
| Assembly | `packages/services/src/services.js` | joins structure + copy + imagery; exposes `*Key` fields and English mirrors for non-localised callers. |

Enforcement is `packages/i18n/src/validate.js` plus the Vite `i18n-guard` plugin:
the guard imports the structure and both dictionaries at build time, checks every
key in all four locales, checks for empty values and unknown locale codes, and
checks that every key the catalogue will request exists. Any failure throws and
`npm run build` exits non-zero. The runtime provider runs the same validation at
module load, and `t()` throws on an unknown key — there is no English fallback
path in the package.

Proven failure modes (each was tested by deliberately breaking the dictionary and
re-running the build):

| Break | Result |
|---|---|
| locale renamed `ht` → `xx` | build fails: “declares unknown locale”, “missing ht” |
| one French value emptied | build fails: “has an empty fr” |
| one catalogue feature key renamed | build fails: “has no entry in SERVICE_STRINGS” |

Acceptance: set language to each of EN/FR/ES/HT and confirm every one of the 118
strings renders, with no English leaking into a non-English locale.

---

## 2. Information architecture

- [ ] Home — hero, wordmark, positioning, service entry points, proof, CTA
- [ ] Services — all 5 categories, 11 tiers, full feature lists, translated
- [ ] About — real desktop layout (ports the existing mobile page's content)
- [ ] How It Works — real desktop layout
- [ ] Work / portfolio — 5 case studies from `PROJECTS`
- [ ] Contact — email, WhatsApp, socials from `COMPANY`
- [ ] Privacy, Terms — content preserved from the current pages
- [ ] 404 / fallback
- [ ] Navigation: desktop primary nav + mobile nav, language switcher on both

---

## 3. Visual system

- [ ] New token layer (does not reuse legacy `index.css` rules; may reuse values)
- [ ] Typography: Josefin Sans (display / wordmark), Cormorant Garamond (serif),
      Barlow Condensed (UI) — same contract as `packages/brand/src/brand-tokens.css`
- [ ] Layout primitives: container, grid, stack, section rhythm
- [ ] Desktop-specific compositions for `/about`, `/services`, `/how`
- [ ] Mobile compositions are designed, not inherited by media query from desktop
- [ ] Motion budget defined; respects `prefers-reduced-motion`

---

## 4. Wordmark — non-negotiable

- [ ] Rendered only through `@mx/brand` `MetallicWordmark`
- [ ] No new `MetallicWordmark` variant, size, colour or letterform
- [ ] Gold sweep keyframes (`mx-ray`, 6 s) unchanged
- [ ] `Λ` stays `Λ`; `I` stays crimson
- [ ] `55px` tracking / `padding-left` preserved at hero size
- [ ] Mobile overrides (`max-width: 768px`, `380px`) preserved
- [ ] `aria-hidden="true"` retained; accessible name supplied by the parent
- [ ] Screenshot comparison hero / nav / footer against `pre-reset-2026-12-08`
      builds, at 1440px and 390px

---

## 5. Accessibility & quality

- [ ] Semantic landmarks, one `h1` per page, heading order
- [ ] Keyboard-only pass over nav, language switcher, forms, footer
- [ ] Visible focus states
- [ ] Colour contrast: gold `#FFD700` on `#060606` and on white surfaces checked
- [ ] Images have `alt`; decorative imagery is `alt=""`
- [ ] Language switch updates `<html lang>`
- [ ] No client-side route renders blank on hard refresh (SPA fallback works)

---

## 6. Performance

- [ ] Three.js (if retained) stays lazily imported and out of the entry chunk
- [ ] Fonts: subset/preload; no invisible-text flash on the wordmark
- [ ] Images: WebP where available, explicit dimensions, lazy below the fold
- [ ] Entry JS and CSS budget agreed and recorded before Phase D

---

## 7. Translation QA workflow

- [ ] FR and HT reviewed by the owner (written wording, not machine output)
- [ ] ES reviewed for accent correctness
- [ ] Item-by-item check against the conditions register (§1.4)
- [x] `packages/i18n` encoding verified (valid UTF-8; earlier "mojibake" was a terminal artefact)
- [x] A script asserts key parity across all four locales — `node scripts/verify-i18n.mjs` (`npm run verify:i18n`)

### 7.1 What the verification script checks

`scripts/verify-i18n.mjs` is dependency-free (Node 18+, no build step) and runs
the same rules as the Vite guard, without needing Vite:

| Rule | Failure message |
|---|---|
| Every dictionary key has a non-empty EN, FR, ES and HT value | `SERVICE_STRINGS: "<key>" has an empty "<locale>"` |
| No unknown locale is introduced | `... has an unknown locale "<locale>"` |
| Every key the catalogue requests exists in the dictionary | `catalogue: "<key>" has no entry in SERVICE_STRINGS` |
| No U+FFFD or double-encoded UTF-8 survives in any value | `... contains U+FFFD` / `... contains a double-encoded UTF-8 sequence` |
| The 11 monetary values match the approved register | `catalog: price register drifted` |
| `MAURINEX MEDIA SETUP` is verbatim in all four locales | `product name: ... must be "MAURINEX MEDIA SETUP"` |
| The 13 conditions in §1.4 still appear in the English copy | `conditions: "<text>" is missing from the English service copy` |

Unused service keys are reported as warnings, not failures, so dead copy is
visible without blocking a build.

Each failure path was proven on a scratch copy of the repository (never on the
working tree): emptying one HT value, changing `$80` to `$80.00`, and renaming
one catalogue key each exit `1` with the specific message above. The clean tree
exits `0` with `OK — every key resolves in all four locales.`

The script does **not** judge wording quality. That remains owner review
(§7, items 1–3).

---

## 8. Out of scope — do not touch in Phase C

- `netlify/functions/**`
- `netlify.toml`
- `package-lock.json`, root dependency set
- Any database, schema, or environment variable
- `MX_CONTROL_ADMIN_EMAIL`, the `mx_control_session` cookie, Google OAuth config
- `apps/web/public/mx-control/**`

Any of these needing a change is a **separate** decision and a separate branch.

---

## 9. Exit criteria

Phase C is done when all of the following hold:

1. Every page in §2 exists, is responsive, and has a deliberate desktop layout.
2. All 118 service strings render in EN/FR/ES/HT with no English fallback outside EN.
3. The wordmark passes screenshot parity at 1440px and 390px.
4. `npm run build` is clean; `/mx-control/` still serves.
5. `git diff pre-reset-2026-12-08 -- netlify netlify.toml package-lock.json` is empty.
6. Owner has reviewed the FR/HT service wording.
