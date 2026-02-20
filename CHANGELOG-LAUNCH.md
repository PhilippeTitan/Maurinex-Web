# Launch Changelog (Pre-Launch Hardening)

This changelog documents the major launch-cycle work delivered across the recent implementation commits.

## Scope Covered
- `a913562` — UI overhaul: desktop nav system, video polish, mobile scroll fixes, checkout redesign
- `048dc1e` — major messaging/contracts refactor, mobile inbox split, contract flow stabilization
- `751b5f5` — launch stabilization across header, inbox, auth guard, mobile flows, and cleanup

## 1) Header / Navigation System
### Unified top UI (desktop + mobile)
- Built and standardized a shared top navigation layer across pages using `floating-top-ui`.
- Desktop:
  - Left brand block, right utility/nav actions, bubble-hover nav behavior.
  - Services mega-dropdown with grouped categories and quick links.
  - Utility menu (login/signup or profile/logout + language controls).
- Mobile:
  - Replaced inconsistent old header variants with logo + contact + burger pattern where applicable.
  - Removed/neutralized black-bar conflicts on pages using floating controls.
  - Added page-specific offsets and anchor variables for stable positioning.

### Alignment and placement hardening
- Fixed desktop top-bar lane structure to true `1fr auto 1fr` so left/right groups are pinned correctly and center stays clean.
- Added page-specific desktop inbox docking behavior for profile/hoster/streamer/manager layouts.
- Ensured desktop-only and mobile-only elements are explicitly hidden at correct breakpoints.

## 2) Home Background Video Pipeline
### Performance optimization
- Iterated video strategy from heavy source to compressed variants for decode stability.
- Added mobile guardrail to disable background video on constrained contexts:
  - mobile viewport
  - reduced motion
  - data saver
- Enabled fallback behavior when video is disabled.

### Loop smoothness work
- Reduced visible loop snap via transition timing and fade strategy.
- Removed or toned down expensive debug/visual effects that impacted frame pacing.
- Validated improvements using live runtime diagnostics (readyState, wait/play churn, dropped frames).

## 3) Mobile Scroll + Interaction Stabilization
- Resolved inconsistent mobile scroll lock/unlock behavior.
- Added explicit page scroll locking utilities for inbox/chat overlays.
- Fixed cases where only two-finger scroll worked by removing conflicting overflow/interaction states.
- Ensured focus overlays (inbox/chat/detail) lock background scrolling correctly and release cleanly.

## 4) Services UX (Desktop + Mobile)
### Desktop services dropdown
- Upgraded nav services menu to structured grouped categories.
- Added footer actions for `Buy More` and `Checkout` with cart count.
- Added height/overflow behavior so long lists stay contained and scroll internally.
- Improved hover persistence so dropdown stays open while pointer is inside menu.

### Mobile services behavior
- Reworked card/detail behavior to be modal-focus friendly.
- Disabled background scrolling while detail card is active.
- Fixed layer/clickability issues (including add-to-cart interaction).
- Updated card sizing/spacing and close button alignment.
- Improved text wrapping/label readability for long multilingual entries.

## 5) Checkout Redesign
- Consolidated checkout into a cleaner one-box flow.
- Removed redundant fields and moved toward auto-context fields (where possible).
- Added compact selected-services presentation and service-count affordances.
- Added price/total packaging visibility.
- Reworked modal hierarchy/centering and header consistency with home style.
- Improved mobile visual parity by reusing premium card language where appropriate.

## 6) Contact Flow Simplification
- Removed redundant services-summary logic from contact path when checkout became source of truth.
- Kept contact focused on communication channels and direct reach-out.
- Reduced duplicated service-selection UI between contact and checkout.

## 7) Messaging System Refactor (Major)
### Structural split: Inbox vs Contracts
- Implemented two-tab model (`Inbox`, `Contracts`) across shared messaging surfaces.
- Separated onboarding/direct threads from contract-related threads.
- Unified thread rendering logic and preview text handling.

### Desktop inbox panel
- Built/normalized desktop inbox panel with:
  - thread list
  - unread badges
  - active chat view inside the same panel
  - message composer with enter-to-send
- Fixed panel anchoring/docking issues so it does not spawn detached at page bottom.
- Fixed open/close state collisions between list panel and active chat panel.

### Mobile inbox/chat
- Upgraded mobile to full-screen overlay behavior.
- Ensured home/background content freezes when messaging is active.
- Fixed incomplete coverage issues where old UI did not occupy full screen.
- Added/normalized back navigation and state restoration.

### Unread/badge synchronization
- Added unread model based on `lastMessageAt` and seen timestamps per mission/user.
- Added cache-first rendering for faster visual feedback.
- Added refresh hooks on focus/storage/custom events to reduce stale badge delays.
- Synced badge behavior across top icon, panel badges, and mobile bottom nav badge.

## 8) Maurinex Direct Messaging / Access Rules
- Enabled direct-user communication behavior to Maurinex thread path while preserving contract-bound controls elsewhere.
- Adjusted mission/message permission checks on backend to use robust numeric ID comparisons.
- Ensured onboarding/welcome-thread handling appears in inbox model correctly.

## 9) Auth + Session Hardening
- Added strict profile/session guard logic:
  - if profile/user data is missing (`401/404`), client auto-clears auth and redirects to login.
- Stopped auto-creating missing profile rows in `get-profile`; now returns missing-profile response.
- Added lifecycle checks (initial load/focus/pageshow/interval) for future-proof auth invalidation.

## 10) Profile Performance Improvements
- Added cache-first profile hydration (profile/channels/missions) with TTL.
- Reduced repeated heavy re-sync loops that caused multi-second delays on every open.
- Kept fresh fetch path after cache expiry while preserving fast first paint.

## 11) Hoster / Streamer / Core Contract Evolution
- Advanced contract state and negotiation pathways (price/time/both and related controls) in Hoster/Streamer flows.
- Expanded Core page and role-specific responsibility views.
- Added mission execution/protocol plumbing in backend around contract lifecycle and setup phases.
- Added database migration support for execution-focused mission fields and flow progression.

## 12) Marketplace (Streamer) Mobile UI Revamp
- Converted channel listings toward compact card-grid style closer to services language.
- Simplified modal detail hierarchy (profile-first, booking, rate, action flow).
- Added compact stats/structure sections and continuity of card visuals across stages.
- Fixed mobile modal overflow/fit issues and viewport clipping.

## 13) Accessibility / Quality Passes
- Addressed multiple login form a11y issues (labels/alt handling and related warnings).
- Removed or reduced inline-style debt where practical.
- Performed mojibake scan/fixes across touched surfaces.

## 14) Cleanup / Deletions / Dead Code
- Removed obsolete debug artifacts and temporary runtime files.
- Removed dead/unused verification endpoints:
  - `verify-facebook`, `verify-tiktok`, `verify-twitch`, `verify-youtube`, `auth-tiktok`
- Removed deprecated debug script(s) and stale netlify log artifacts from tracked files.

## 15) Current Access Toggle (Temporary)
- Temporarily disabled direct entry to `Hoster`, `Streamer`, and `Core` from public/home/mobile nav surfaces until those areas are launch-ready.
- Replaced active routing with explicit “Coming Soon / temporarily disabled” behavior in entry points.

## Key Files Most Impacted
- Frontend shared logic:
  - `assets/js/app.js`
  - `assets/js/mobile-nav.js`
  - `assets/js/nav-safety.js`
  - `assets/js/desktop-top-ui.js`
- Shared styling:
  - `assets/css/style.css`
  - `assets/css/desktop-top-ui.css`
  - `index.css`
- Primary pages:
  - `index.html`
  - `services/index.html`
  - `checkout/index.html`
  - `contact/index.html`
  - `login/index.html`
  - `profile/index.html`
  - `social-assistance/Hoster/index.html`
  - `social-assistance/Streamer/index.html`
  - `social-assistance/Manager/index.html`
- Backend functions:
  - `netlify/functions/get-profile.js`
  - `netlify/functions/get-my-missions.js`
  - `netlify/functions/get-mission-messages.js`
  - `netlify/functions/send-message.js`
  - plus mission/contract execution helpers added in cycle

## Notes
- This document is intentionally implementation-focused for launch traceability.
- If needed, a second pass can break this into:
  - `user-visible changes`
  - `backend/data changes`
  - `post-launch backlog`
