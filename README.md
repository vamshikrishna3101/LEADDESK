# LeadDesk Mini

> A small lead-capture product: public landing page with a form, admin dashboard to review,
> search, and update lead status.

Built for the Digital Heroes Internship Qualification Task — Role 04, Full Stack Development.

## Stack

Spring Boot (Java 17) + PostgreSQL + Spring Security (session-based auth, Argon2id hashing) on
the backend. React + TypeScript + Vite + Tailwind on the frontend.

## Running locally

```bash
# 1. Start Postgres
docker compose up -d

# 2. Backend
cd backend
./mvnw spring-boot:run
# Runs on http://localhost:8080 — seeds an admin user from ADMIN_EMAIL/ADMIN_PASSWORD
# (defaults: admin@leaddesk.local / changeme123) on first boot.

# 3. Frontend (separate terminal)
cd frontend
npm install
npm run dev
# Runs on http://localhost:5174
```

Public form: `http://localhost:5174`
Admin login: `http://localhost:5174/admin/login`

## Data model

```
Lead: id, name, email, budget_range, message, status (NEW/CONTACTED/CLOSED), created_at, updated_at
AdminUser: id, email, password_hash, created_at
```

## Auth approach

Session-based (not JWT) — Argon2id password hashing, session ID rotation on login, CSRF
protection via a dedicated `/api/csrf` endpoint (rather than reading a cross-domain cookie
directly, which doesn't work once frontend and backend are deployed to separate domains — see
`docs/architecture.md` if present, or the APIMeter case study this pattern was carried over
from). The admin account is seeded from environment variables into a real, hashed database row
on first boot — not a hardcoded credential check in the request-handling code.

## Deployment

Backend: Docker-based deploy (see `backend/Dockerfile`) to Render, Neon, or any host that runs
containers. Frontend: static site build (`npm run build` → `dist/`) to Render, Vercel, or
Netlify.

Required env vars for a cross-domain deploy (frontend and backend on different hosts):
```
COOKIE_SECURE=true
COOKIE_SAME_SITE=None
FRONTEND_URL=<your deployed frontend URL>
```

## Where AI was used

[Fill in: which parts you used Claude/ChatGPT for, and what you changed or decided differently
afterward — this is a required part of the submission, not optional.]
