# Admin Panel (Local) — Quick Start

This folder contains a small in-browser React demo and a lightweight Node static server to avoid CORS/file:// issues when loading JSX via Babel.

Run locally:

```powershell
cd "C:\MAURINEX\Maurinex Web\Admin Panel (Local)"
npm start
# then open http://localhost:5173/ in your browser
```

Notes:
- This setup uses the in-browser Babel transformer and Tailwind CDN for quick development only. For production, precompile JSX and install Tailwind as a build step.
- If you prefer a bundler (Vite/CRA), I can scaffold that next.
