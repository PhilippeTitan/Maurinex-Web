# Maurinex Admin Backend

Provides a small Express API that the Admin Control Center can call to manage Docker and the `libretranslate` container.

Install & run:

```bash
npm install
npm start
```

Endpoints:
- `GET /api/container/status?name=libretranslate`
- `POST /api/container/start` with JSON `{ "name": "libretranslate" }`
- `POST /api/container/stop`
- `POST /api/container/restart`
- `GET /api/metrics`

The server runs on port 3000 by default. Adjust `server.js` or `PORT` env var if needed.
