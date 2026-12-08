# Branch state — Phase C integration snapshot

**Recorded:** 2026-12-08

This file is a dated snapshot so the visual workstream and the structural
workstream can be reconciled later without guesswork. It is not a merge plan and
it does not authorize any git operation. Push, merge, cherry-pick, reset and
branch deletion all remain owner decisions.

---

## 1. Refs

| Ref | Tip | Role |
|---|---|---|
| `origin/main` | `d04e9f5f` | Published base; the integration point |
| `main` (local) | `bc82c43f` | Structural workstream (this agent), 2 commits ahead of `origin/main`, **not pushed** |
| `redesign/maurinex-visual-reset` | `a24e411a` | Visual workstream (Codex), **not pushed** |
| `wip/deepseek-site-draft-2026-12-08` | `f63afc4b` | Archived first-draft site, local only, **do not merge** |

Tags in place: `pre-reset-2026-12-08` → `5891f0e1`,
`scaffold-2026-12-08` → `687d4a84`.

---

## 2. Graph

```
a24e411a (redesign/maurinex-visual-reset) Replace site visuals with black screen shells
22090108                                 Make service copy a validated single source of truth
|
| bc82c43f (main)  Add security remediation proposal for the six backend findings
| c647c120         Make service copy a validated single source of truth
|/
d04e9f5f (origin/main) Add Phase C checklist and separate backend verification task
d9cbd751               Stop tracking node_modules and build output
```

`wip/deepseek-site-draft-2026-12-08` (`f63afc4b`) also forks from `c647c120` and
is not drawn above.

---

## 3. Shared versus unique

| Commit | On `origin/main` | On local `main` | On `redesign/*` | Note |
|---|---|---|---|---|
| `d04e9f5f` and earlier | yes | yes | yes | Shared history |
| `c647c120` | no | yes | no | Localization foundation |
| `22090108` | no | no | yes | Codex's equivalent of `c647c120` |
| `bc82c43f` | no | yes | no | Security remediation proposal |
| `a24e411a` | no | no | yes | Visual replacement |

`git diff c647c120 22090108` is **empty**: the two localization commits produce
identical trees. They differ only in SHA and author metadata. The localization
changes are therefore present on the visual branch already; they are not
duplicated later.

`f63afc4b` (WIP draft) contains the same localization tree plus a first-draft
public site (`apps/web/src/site/**`, `packages/i18n/src/site.js`, and the
entry/config edits needed to mount it). It is superseded in intent by
`a24e411a` and is kept only for reference.

---

## 4. Likely overlap at integration

| Path | Structural side | Visual side | Expected resolution |
|---|---|---|---|
| `apps/web/src/main.jsx` | unchanged on `main` | rewritten by `a24e411a` | Take the visual entry |
| `apps/web/src/reset/**` | absent | added by `a24e411a` | Take the visual implementation |
| `packages/i18n/src/strings.js` | unchanged since `c647c120` | +8 keys in `a24e411a` | Keep both: additive |
| `apps/web/src/App.jsx`, legacy pages | untouched | may be replaced | Visual side |
| `packages/i18n/src/{index,validate}.js`, `package.json` | unchanged on `main` | unchanged on `a24e411a` | No conflict |
| `packages/services/**` | catalogue, localize, projects, company | consumed, not edited | No conflict expected |
| `packages/brand/**` | untouched | must stay untouched | Protected |
| `netlify/**`, `netlify.toml`, lockfile | untouched | untouched | Out of scope |

The first-draft site on the WIP branch touches `apps/web/vite.config.js`
(adds `@mx/services/*` and `@mx/i18n/*` aliases). The visual branch does not.
If the visual implementation imports from `@mx/services/*`, those aliases will
need to be carried over; that is an integration decision, not a change made now.

---

## 5. Rules in force

1. No push, merge, cherry-pick, reset, rebase or branch deletion without the
   owner's explicit authorization.
2. The structural workstream does not edit `apps/web` visuals or the visual
   branch.
3. The visual workstream keeps its changes on its branch until authorized.
4. `packages/brand/**` and the canonical wordmark are protected.
5. Backend, Netlify configuration, schema and credentials remain out of scope
   for both workstreams in Phase C.
