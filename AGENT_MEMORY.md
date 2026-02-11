# Maurinex Agent Persistent Memory

## Project State
- **Current Architecture:** "Shadow Bridge" (Internal Terminal -> JSON Inbox -> VIP Agent -> JSON Outbox) - **COMPLETE**.
- **Website Focus:** Priority shifted to completing the main website. Admin panel is stable and on hold.
- **Key Files:** 
    - `translations/all.js`: Synced and refined.
    - `server.js`: Shadow Bridge endpoints active.
    - `consolidated (concept).js`: Terminal logic integrated.

## Recent Milestones
- **Lighthouse:** Performance optimizations completed and verified.
- **AI Integration:** Successfully integrated with fallback models and retry logic.
- **Git Workflow:** Configured to always `git add` and `git push` upon completion of tasks.

## Next Objective
- Finalize remaining website components and styles.
- Maintain persistence across server/agent restarts via this file.

## Pending Commit (2026-02-11)
- Mobile Services redesign:
  - Removed mobile header block and tightened sticky tabs alignment.
  - Added accordion group headers with counts and 2-column grid layout.
  - Compact card layout now uses `icon → price → name` row; removed card dropdown indicator.
  - Shrunk icon/title/price styling and added aggressive title wrapping.
  - Files touched: `services/index.html`, `services/services.js`, `services/services.css`.
