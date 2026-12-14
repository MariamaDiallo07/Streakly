# Streakly

A habit tracker where you build habits, track streaks, earn XP and level up.
Full stack project: React frontend and Node.js/Express backend, with JWT authentication and PostgreSQL through Prisma.

**Live demo:** https://streakly-nine.vercel.app
**API health check:** https://streakly-api-1rju.onrender.com/api/health

## Features

- Register and log in (passwords hashed with bcrypt, sessions with JWT)
- Create, search and delete habits
- Mark habits done each day; streak, completion rate, XP and level are calculated on the server
- Analytics page with stats and a streak leaderboard
- Every user can only access their own data

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | Node.js, Express |
| ORM | Prisma |
| Database | PostgreSQL (hosted on Supabase) |
| Auth | bcryptjs, JSON Web Tokens |
| Deployment | Vercel (frontend), Render (backend) |

## Architecture

React (Vercel) -> Express API (Render) -> Prisma -> PostgreSQL (Supabase)

## Run locally

### 1. Clone

```bash
git clone https://github.com/MariamaDiallo07/Streakly.git
cd Streakly
```

### 2. Backend

```bash
cd backend
npm install
```

Create `backend/.env` (see `.env.example`):

```
DATABASE_URL=
DIRECT_URL=
JWT_SECRET=
PORT=5000
FRONTEND_URL=http://localhost:5173
```

```bash
npx prisma migrate deploy
npm run dev
```

### 3. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```
VITE_API_URL=http://localhost:5000
```

```bash
npm run dev
```

## API endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | no | Create an account |
| POST | /api/auth/login | no | Log in, returns a token |
| GET | /api/me | yes | Current user (username, XP, level) |
| PUT | /api/me | yes | Update username |
| PUT | /api/me/password | yes | Change password |
| GET | /api/habits | yes | List my habits |
| POST | /api/habits | yes | Create a habit |
| PUT | /api/habits/:id | yes | Edit a habit |
| DELETE | /api/habits/:id | yes | Delete a habit |
| POST | /api/habits/:id/toggle | yes | Mark done / undo for today |
| GET | /api/completions/today | yes | Habit ids done today |
| GET | /api/completions?days=90 | yes | Completion history |

## Database schema

User (1) -> (many) Habit (1) -> (many) Completion