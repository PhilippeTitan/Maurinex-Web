# Backend verification — separate task

**Status:** documented, not executed. Requires owner-supplied credentials.
**Why this file exists:** the reset-phase checks proved the functions *load* and
that unauthenticated requests are rejected. That is not proof the backend works.
A `401` only proves the auth guard is in front of the handler.

---

## 1. What has actually been verified so far

| Check | Method | What it proves | What it does not prove |
|---|---|---|---|
| `mx_auth_me` returns `401 {"authenticated":false}` | local `node -e require()` | module loads, no syntax error, guard rejects anonymous | nothing about a signed-in session |
| `mx_licenses` returns `401 {"error":"unauthorized"}` | local `node -e require()` | same | licensing logic never ran |
| `mx_support` returns `401 {"error":"unauthorized"}` | local `node -e require()` | same | support logic never ran |
| `/mx-control/` returns 200 | HTTP GET | static assets ship unchanged | the panel cannot log in |
| `git diff pre-reset -- netlify` empty | git | no file was edited | nothing about runtime behaviour |

Every row above stops at the auth boundary. **No authenticated request has been
made in this reset.** Database reads and writes are entirely unverified.

---

## 2. What a real verification requires

### 2.1 Credentials (owner must supply)

- A Netlify personal access token with access to site `velvety-melba-e9d204`, **or**
  a running `netlify dev` session with the site's environment pulled locally.
- An authenticated MX Control session cookie (`mx_control_session`), which requires
  completing Google OAuth as `MX_CONTROL_ADMIN_EMAIL`.
- Read-only database credentials are preferable to the production URLs; if the
  production URLs are used, they must be supplied as a throwaway copy and rotated
  afterwards.

**Never commit any of the above.** No token, cookie or connection string goes into
the repo, a commit message, or this document.

### 2.2 Scope — read-only first

Run against a **preview deploy**, never production:

1. `mx_auth_me` **with** a valid cookie → expect `{authenticated: true, email: <admin>}`.
2. `mx_licenses` → list licences; confirm the response shape and count match what
   the panel displays today.
3. `mx_support` → list threads; confirm threads exist and timestamps parse.
4. One `mx_table` call against a **non-sensitive** table → confirm the query path
   works end to end.
5. `mx_env_secrets` → confirm it still requires an authenticated admin and returns
   the same key set. Do **not** record the values.

### 2.3 Deliberately excluded from automated verification

These endpoints are irreversible or destructive. They are verified manually, with
the owner present, on a copy:

- anything that writes to `MAURINEX_PANEL_DB`, `MAURAIR_SITE_DB_URL`,
  `MAURICELLE_DATABASE_URL`, `MMR_DB_URL`, `SMS_DB_URL`
- licence issuance / revocation
- SMS send
- payment or subscription changes

---

## 3. Known findings that belong to the hardening phase (F), not this one

Recorded here so they are not lost. **None of these are being changed now.**

1. **`mx_env_secrets` returns plaintext `secret_value` to the browser.** It is behind
   admin auth, but the value crosses the network in the response body and is
   rendered in a password input with a Reveal control. A server-side masking option
   should exist.
2. **`mx_table` dumps up to 100 rows of any table in any connected project DB.**
   No column allowlist, no redaction.
3. **`_mx_ably.cjs` exports a `handler`.** Netlify may expose helper files with a
   `handler` export as callable endpoints. Helpers should live outside the functions
   directory, or be renamed so they cannot be invoked directly.
4. **`mx_projects.cjs` and `mx_db_diag.cjs` are unreferenced by the panel UI.** Dead
   surface area that is still callable.
5. **`ABLY_API_KEY` is absent from the dev environment**, so support realtime
   degrades to a 10-second poller. Any "realtime works" claim must be tested with the
   key present.
6. **Five separate databases behind one admin panel.** No migration history is in
   the repo; schema changes are opaque.

---

## 4. Gate

Backend verification is **not** a Phase C dependency. Phase C touches
`apps/web` and `packages/i18n` only. This task runs when the owner provides
credentials and is scheduled independently of the visual reset.
