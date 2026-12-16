# Miro Dev

A real-time collaborative whiteboard for teams. Create boards inside an
organization, draw together, and see each other's cursors and changes live.

| | |
|---|---|
| **Live app** | https://miro-dev.vercel.app |
| **API** | https://miro-backend.vercel.app |
| **Repository** | https://github.com/i-OmSharma/miroDev |

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [API](#api)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Known limitations](#known-limitations)

## Features

**Boards**
- Organizations with member invites
- Create, rename, delete and share boards by link (rename and delete are limited to the board's author)
- Search by title and mark favourites

**Canvas**
- Rectangle, ellipse, text, sticky note and freehand pen
- Select, multi-select, move and resize
- Fill colour, bring to front, send to back, delete
- Undo and redo (`Ctrl/Cmd + Z`, `Ctrl/Cmd + Shift + Z`)
- Scroll to pan
- Live cursors, selections and participant avatars
- Up to 100 layers per board

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, React Router, Tailwind CSS, shadcn/ui, Zustand |
| Backend | Node.js, Express |
| Authentication | [Clerk](https://clerk.com) |
| Database and server functions | [Convex](https://convex.dev) |
| Real-time collaboration | [Liveblocks](https://liveblocks.io) |

## Architecture

```mermaid
flowchart LR
    B[Browser: React app]
    B -->|sign in| C[Clerk]
    B -->|boards and favourites| D[(Convex)]
    B -->|request room token| E[Express API]
    E -->|verify session| C
    E -->|check board's organization| D
    E -->|sign token| L[Liveblocks]
    B <-->|live canvas| L
```

The Express API exists to keep the Liveblocks secret key off the browser. It
issues a room token only when the signed-in user's active organization owns the
board.

## Project structure

```
.
├── backend/
│   ├── app.js            Express app and POST /api/liveblocks-auth
│   ├── server.js         Local server entry point
│   ├── app.test.js       API test
│   ├── vercel.json       Express preset for Vercel
│   └── convex/           Database schema, queries and mutations
└── frontend/
    ├── vercel.json       Single-page app rewrites
    ├── vite.config.ts    Path aliases and dev proxy
    ├── public/           Static assets
    └── src/
        ├── app/          Dashboard and board screens
        ├── components/   Shared UI
        ├── hooks/  lib/  providers/  store/  types/
        ├── App.tsx       Routes
        └── liveblocks.config.ts
```

The frontend imports Convex's generated API from `backend/convex`, so both
folders must stay in the same repository.

## Getting started

### Prerequisites

- Node.js 22 or 24
- Accounts on Clerk, Convex and Liveblocks

### 1. Install

```bash
git clone https://github.com/i-OmSharma/miroDev.git
cd miroDev
(cd backend && npm install)
(cd frontend && npm install)
```

### 2. Configure Clerk

1. Create an application.
2. Enable **Organizations**.
3. Create a JWT template using the **Convex** preset. Keep the name `convex`.

### 3. Set environment variables

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**`backend/.env`**

| Variable | Description |
|---|---|
| `CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `CONVEX_URL` | Convex deployment URL |
| `LIVEBLOCKS_SECRET_KEY` | Liveblocks secret key |
| `FRONTEND_URL` | Allowed origin, `http://localhost:5173` locally |
| `PORT` | Local port, default `4000` |

**`frontend/.env`**

| Variable | Description |
|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | Same Clerk publishable key |
| `VITE_CONVEX_URL` | Same Convex deployment URL |
| `VITE_API_URL` | Backend URL. Leave empty locally; Vite proxies `/api` |

`VITE_` variables are embedded in the browser bundle. Never put a secret in them.

### 4. Set up Convex

```bash
cd backend
npm run convex    # creates or links a project and writes .env.local
```

Copy `CONVEX_URL` from `backend/.env.local` into both `.env` files. Then, in a
second terminal inside `backend/`:

```bash
npx convex env set CLERK_JWT_ISSUER_DOMAIN https://<your-app>.clerk.accounts.dev
```

### 5. Run

```bash
cd backend && npm run dev      # http://localhost:4000
cd frontend && npm run dev     # http://localhost:5173
```

Keep `npm run convex` running while you edit files in `backend/convex/`.

## Scripts

| Folder | Command | Purpose |
|---|---|---|
| `backend` | `npm run dev` | Start the API with auto-reload |
| `backend` | `npm start` | Start the API |
| `backend` | `npm run convex` | Sync Convex functions to the dev deployment |
| `backend` | `npm test` | Run the API test |
| `frontend` | `npm run dev` | Start the Vite dev server |
| `frontend` | `npm run typecheck` | Type-check |
| `frontend` | `npm run build` | Production build into `dist/` |
| `frontend` | `npm run preview` | Serve the production build |

## API

### `POST /api/liveblocks-auth`

Returns a Liveblocks token for one board.

- Header: `Authorization: Bearer <Clerk session token>`
- Body: `{ "room": "<board id>" }`

| Status | Meaning |
|---|---|
| `200` | Token issued |
| `400` | `room` is missing |
| `401` | No valid session |
| `403` | Board not found or owned by another organization |

## Deployment

Both apps deploy to Vercel as **two projects from one repository**. Real-time
traffic goes through Liveblocks and Convex, so the API needs no WebSocket server.

### 1. Database

```bash
cd backend
npx convex deploy
npx convex env set --prod CLERK_JWT_ISSUER_DOMAIN https://<your-clerk-domain>
```

For a demo, you can skip this and use the development deployment and Clerk
development keys. A Clerk production instance requires a domain you own.

### 2. Backend project

Import the repository in Vercel and set **Root Directory** to `backend`. Add
`CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CONVEX_URL`,
`LIVEBLOCKS_SECRET_KEY` and `FRONTEND_URL`. All must be non-empty; use a
placeholder for `FRONTEND_URL` until step 4.

### 3. Frontend project

Import the same repository again with **Root Directory** `frontend`. Keep
**Include source files outside of the Root Directory** enabled. Add
`VITE_CLERK_PUBLISHABLE_KEY`, `VITE_CONVEX_URL` and `VITE_API_URL` (the backend
production URL, without a trailing slash).

### 4. Connect them

Set the backend's `FRONTEND_URL` to the frontend production URL and redeploy the
backend.

Environment variable changes take effect only after a redeploy. The API accepts
one frontend origin, so Vercel preview URLs cannot open boards.

### Redeploy with the Vercel CLI

The live projects (`miro-backend`, `miro-dev`) are deployed from the CLI,
so a Git push does not update them.

```bash
# Convex functions (from backend/)
npx convex deploy

# API
cd backend && vercel deploy --prod

# Web app: built locally, because it imports ../backend/convex
cd frontend
vercel pull --yes --environment=production
vercel build --prod
vercel deploy --prebuilt --prod
```

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| Blank page, console says `Set VITE_CONVEX_URL...` | Fill `frontend/.env` and restart Vite |
| API exits with `Missing in backend/.env` | Add the listed variables |
| `CLERK_JWT_ISSUER_DOMAIN ... value was not set` | Set it on the Convex deployment, not in `.env` |
| Stuck on the loading logo after sign-in | Check the Clerk JWT template is named `convex` and the issuer domain matches |
| Board canvas never loads | `FRONTEND_URL` must exactly match the app's origin; check the Liveblocks key |

## Known limitations

- Convex queries and favourite mutations do not verify organization membership.
  Fix this before storing anything sensitive.
- The only automated test covers the API's rejection of signed-out requests.
