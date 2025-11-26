# RoadWatch Backend

This is the backend API for RoadWatch (v3) providing user authentication and report endpoints.

Getting started

1. Copy `.env.example` to `.env` and set `MONGODB_URI` and `JWT_SECRET`.

2. Install dependencies:

```bash
cd backend
npm install
```

3. Run in development:

```bash
npm run dev
```

Notes about development DB:

- If you provide `MONGODB_URI` in a `.env` file, the server will connect to that MongoDB instance and persist data.
- If you do NOT provide `MONGODB_URI`, the server will run in an in-memory fallback mode (no external MongoDB required). In this mode data is stored in memory and will be lost when the server restarts. This avoids relying on system libraries or downloading MongoDB binaries during dev.

To use a remote MongoDB (e.g., Atlas), set `MONGODB_URI` and a strong `JWT_SECRET` in `.env` and restart the server.

API endpoints

- POST `/api/auth/signup` - create user: { name, email, password }
- POST `/api/auth/login` - login: { email, password } -> returns { token, user }
- POST `/api/report` - create report (Bearer token) { route, condition, imageUrl }
- GET `/api/reports` - list reports (Bearer token)
- DELETE `/api/report/:id` - delete report (owner only)
- GET `/api/routes` - list route suggestions (no auth)
