# ManageFlow

ManageFlow is split into separate frontend and backend applications:

- `frontend/` — React, Vite, React Router, and Tailwind.
- `backend/` — Express API, MongoDB/Mongoose, bcrypt, and MongoDB-backed sessions.

Start MongoDB first. Configure `backend/.env` from `backend/.env.example`, configure `frontend/.env` from `frontend/.env.example`, then run each app in a separate terminal:

```bash
cd backend
npm install
npm run seed:admin
npm run dev
```

```bash
cd frontend
npm install
npm run dev
```

Use the admin email and password configured in `backend/.env` to sign in. More setup details are in [backend/README.md](backend/README.md).
