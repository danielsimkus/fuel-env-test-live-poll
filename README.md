# Live poll

A one-question poll where results update live in every open browser over WebSockets. The page and the WebSocket endpoint (`/ws`) are served by one Node process.

## Run

Node.js 22+.

```sh
npm ci
npm start            # http://localhost:3000 (PORT to change)
```

Open the page in two windows and vote: both update instantly, and the "watching" count shows how many browsers are connected.

If you put it behind a proxy, the proxy must pass WebSocket upgrades on `/ws`, otherwise the page shows "Disconnected, retrying…".

`GET /health` returns `{"ok": true, "viewers": <n>}`.

## Tests

```sh
npm test
```
