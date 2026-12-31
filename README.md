# mess-web

React + Vite frontend for **MessMate** — provides Resident meal skip/claim & credit views and Kitchen Staff live headcount, menu editing, and waste-savings dashboards.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Runs on `http://localhost:5173`. Connects to `mess-core-api` (`VITE_CORE_API_URL`) and `mess-ledger-api` (`VITE_LEDGER_API_URL`).
