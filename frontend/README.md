# Frontend (Next.js)

The Wayfare web app for the Travel Planning and Booking Platform.

## Run it

1. Start the backend first (`cd ../backend && npm run start:dev`, port 3000). Its `CORS_ORIGINS` and `FRONTEND_URL` must be `http://localhost:3001`.
2. `cp .env.example .env.local` (the defaults work locally).
3. `npm install`
4. `npm run dev` and open http://localhost:3001

Demo accounts (`sara@demo-seed.test`, `admin@demo-seed.test`, `airline-mod@demo-seed.test`, `hotel-mod@demo-seed.test`) come from the backend demo seed: see `backend/docs/seed.md` for the command and password.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 3001 |
| `npm run lint` | ESLint |
| `npm run typecheck` | Route types + `tsc --noEmit` |
| `npm run build` | Production build |
| `npm run start` | Serve the build on port 3001 |

Run `lint`, `typecheck` and `build` before every PR.

Read [docs/FRONTEND_CONVENTIONS.md](docs/FRONTEND_CONVENTIONS.md) before writing code.
