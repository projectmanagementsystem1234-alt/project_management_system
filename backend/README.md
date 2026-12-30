# ManageFlow backend

Express API with MongoDB via Mongoose, bcrypt password verification, MongoDB-backed sessions, and time-limited password reset tokens.

## Requirements

- Node.js 18 or later
- MongoDB running locally or an accessible MongoDB connection string

## Local setup

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set `MONGODB_URI`, a long random `SESSION_SECRET`, and the frontend origin. Keep `.env` private. Start MongoDB, then create the initial administrator and run the API:

```bash
npm run seed:admin
npm run dev
```

The API listens on `http://localhost:5000`. Check `GET /api/health` to confirm it started.

For the frontend, create `frontend/.env` with:

```env
VITE_API_URL=http://localhost:5000
```

The seeded admin address and password are the `ADMIN_EMAIL` and `ADMIN_PASSWORD` values from `backend/.env`.

## Authentication

- `POST /api/auth/login` checks the email and bcrypt hash, regenerates the session ID, and sets an HttpOnly cookie. Remember me extends the server session to seven days; regular sign-in uses eight hours.
- `GET /api/auth/me` returns the current session user.
- `POST /api/auth/logout` destroys the server session and clears its cookie.
- `POST /api/auth/forgot-password` creates a random, single-use 30-minute token and emails a reset URL when SMTP is configured. In development without SMTP, the URL is logged in the backend terminal.
- `POST /api/auth/reset-password/:token` accepts `{ "password": "a-long-new-password" }` and consumes the token.

All `/api/admin/*` routes require an active admin session. Employee, department, project, task, role, notification, report, and settings endpoints are in `src/routes/admin.js`. Frontend API expectations are also listed in `../frontend/AUTH_API.md`.

## Production notes

Use HTTPS, set `NODE_ENV=production`, configure a real SMTP provider, use a unique high-entropy session secret, and set `FRONTEND_ORIGIN` and `FRONTEND_RESET_URL` to the deployed frontend origin. The session cookie is secure in production.
