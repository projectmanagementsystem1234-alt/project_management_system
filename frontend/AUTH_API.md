# Frontend authentication API contract

The frontend uses `VITE_API_URL` to reach the Express server. Requests for login, current session, logout, password recovery, and admin data include credentials where needed so the HttpOnly session cookie is sent.

## Authentication

- `POST /api/auth/login` accepts `{ "email", "password", "rememberMe" }`. Success returns `{ "user": { "name", "email", "role" } }` and sets the session cookie.
- `GET /api/auth/me` returns `{ "user": { "name", "email", "role" } }` for the current session.
- `POST /api/auth/logout` destroys the current session.
- `POST /api/auth/forgot-password` accepts `{ "email" }` and returns a generic success message.
- `POST /api/auth/reset-password/:token` accepts `{ "password" }`.

## Admin API

Every admin endpoint requires an active administrator session.

- Employees: `GET/POST /api/admin/employees`, `PUT /api/admin/employees/:id`, `PATCH /api/admin/employees/:id` to deactivate.
- Departments: `GET/POST /api/admin/departments`, `PUT /api/admin/departments/:id`.
- Projects: `GET/POST /api/admin/projects`, `PUT /api/admin/projects/:id`.
- Tasks: `GET/POST /api/admin/tasks`, `PUT /api/admin/tasks/:id`.
- Roles: `GET/POST /api/admin/roles`, `PUT /api/admin/roles/:id`.
- Read views: `GET /api/admin/notifications`, `/reports`, and `/settings`.

See `../backend/README.md` for local setup and environment configuration.
