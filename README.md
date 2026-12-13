# KALLANUM POLICE-UM (കള്ളനും പോലീസും)

An authentic, real-time online multiplayer and single-player AI browser game inspired by the traditional Kerala game **Kallanum Police-um**.

---

## Features

- **Online Multiplayer (Socket.IO)**:
  - Create private rooms with 6-character invite codes.
  - Host controls: configure round count, round timer (default 30s), custom character point values, and expansion roles; remove players; start/restart matches.
  - Server-authoritative role assignment, timer synchronization, guess validation, and scoring—secret roles are never sent to other clients until round reveal.
  - Automatic session recovery on refresh/reconnect.
- **Single Player vs AI**:
  - Play against **3 to 11 AI opponents** (4–12 total players).
  - Choose **Easy**, **Medium**, or **Hard** AI Police deduction difficulty.
  - Natural decision delays and LocalStorage career statistics.
- **Traditional Characters & Configurable Scoring**:
  - **Core 6**: King (`1000`), Queen (`800`), Minister (`600`), Soldier (`400`), Police (`200`), Thief (`0`).
  - **Expansion 6 (7–12 players)**: Commander, Royal Advisor, Guard, Archer, Messenger, Spy.
  - **Traditional Twist**: If the Police guesses wrong or runs out of time, the Police scores **0** and the Thief steals the **Police's 200 points** (or configured Police point value).
- **Custom Cartoon Character Art & Animations**:
  - 12 consistent custom SVG character illustrations, 3D role card flip animations, responsive mobile & desktop layout, and synthesized Web Audio sound effects.

---

## Project Structure

```
kallanum-police-um/
├── shared/          # Shared TypeScript types, character catalog, role distribution & scoring engine
├── server/          # Node.js + Express + Socket.IO authoritative multiplayer server & tests
└── client/          # React + Vite + TypeScript + Tailwind CSS + Framer Motion frontend
```

---

## Local Installation & Running

### Prerequisites
- **Node.js** 20+ (tested on Node 24)
- **npm** 10+

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy the example env files:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**`server/.env`**:
```env
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
```

**`client/.env`**:
```env
VITE_SERVER_URL=http://localhost:3001
```

### 3. Build Shared Package & Run Dev Servers
```bash
npm run build --workspace=shared
npm run dev
```
- Frontend runs at `http://localhost:5173`
- Backend runs at `http://localhost:3001` (`GET /health`, `GET /api/stats`)

### 4. Run Automated Tests & Production Build
```bash
npm test
npm run build
```

---

## Deployment Instructions

> **Important:** GitHub Pages hosts static frontend files only and cannot run a persistent Node.js / Socket.IO server. Deploy the **backend** separately, then point the **frontend** to it via `VITE_SERVER_URL`.

### Step 1: Deploy Backend (`server/`)
Deploy the repository to a Node.js hosting provider that supports WebSockets (e.g., **Render**, **Railway**, **Fly.io**, or a VPS):

- **Build command**:
  ```bash
  npm install && npm run build --workspace=shared && npm run build --workspace=server
  ```
- **Start command**:
  ```bash
  npm run start --workspace=server
  ```
- **Environment variables**:
  - `PORT`: provided by platform (e.g. `3001` or `10000`)
  - `CLIENT_ORIGIN`: your deployed frontend origin (e.g. `https://<your-username>.github.io`)

Verify your backend is live by visiting `https://<your-backend-url>/health`.

### Step 2: Deploy Frontend (`client/`) to GitHub Pages
1. Set environment variables before building:
   ```bash
   VITE_SERVER_URL=https://<your-backend-url>
   VITE_BASE_PATH=/<your-repo-name>/
   ```
2. Build the frontend:
   ```bash
   npm run build --workspace=shared && npm run build --workspace=client
   ```
3. Publish `client/dist` to GitHub Pages (via `gh-pages` branch or GitHub Actions).
