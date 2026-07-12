# Smart Job Portal

A recruitment platform for employers and job seekers, built with Django, Django REST Framework, PostgreSQL, JWT auth, and React.

## What's included

- **JWT authentication** — register/login as a candidate or employer, tokens auto-refresh
- **Candidate profiles** — bio, skills, resume upload (PDF/DOC)
- **Employer job postings** — create, edit, search/filter jobs
- **Job applications** — candidates apply, employers move applications through a status pipeline (applied → reviewed → shortlisted → hired/rejected)
- **PostgreSQL-ready** (falls back to SQLite locally if no `DATABASE_URL` is set)

## Project structure

```
smart-job-portal/
├── backend/          Django + DRF API
│   ├── config/        settings, urls
│   ├── accounts/       custom User model, JWT register/login
│   ├── profiles/       candidate & employer profiles, resume upload
│   ├── jobs/            job postings
│   ├── applications/    job applications
│   └── requirements.txt
└── frontend/         React (Vite)
    └── src/
        ├── api/          axios client with JWT auto-refresh
        ├── context/      auth state
        ├── pages/        Login, Register, Jobs, Job detail, Post job, Applications, Profile
        └── components/   Navbar, ProtectedRoute
```

## Running locally

### 1. Backend (Django)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env            # leave DATABASE_URL blank to use SQLite
python manage.py migrate
python manage.py createsuperuser   # optional, for /admin/
python manage.py runserver
```

API runs at `http://127.0.0.1:8000/api/`. Admin panel at `http://127.0.0.1:8000/admin/`.

**To use PostgreSQL locally** instead of SQLite, install Postgres, create a database, then set in `.env`:
```
DATABASE_URL=postgres://postgres:yourpassword@localhost:5432/smart_job_portal
```

### 2. Frontend (React)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

App runs at `http://localhost:5173`.

### 3. Try it out

1. Go to `http://localhost:5173/register`, create an **employer** account
2. Log in, click "Post a job"
3. Register a second account as a **candidate** (use a different browser/incognito window, or log out first)
4. Browse jobs, apply with a cover letter
5. Log back in as the employer → "Applications" → move the application to "shortlisted"

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register/` | Register (candidate or employer) |
| POST | `/api/auth/login/` | Get access + refresh JWT tokens |
| POST | `/api/auth/refresh/` | Refresh an access token |
| GET/PATCH | `/api/profiles/candidate/me/` | View/update candidate profile + resume |
| GET/PATCH | `/api/profiles/employer/me/` | View/update employer/company profile |
| GET/POST | `/api/jobs/` | List jobs (supports `?search=`) / create job (employer only) |
| GET/PATCH/DELETE | `/api/jobs/{id}/` | View/edit/delete a job (owner employer only for writes) |
| POST | `/api/applications/apply/{job_id}/` | Candidate applies to a job |
| GET | `/api/applications/` | List your applications (candidate) or received applications (employer) |
| GET/PATCH | `/api/applications/{id}/` | View an application / update its status (employer only) |

## Deploying for free

This stack can be hosted for $0, with one caveat: Render's free PostgreSQL is deleted after 30 days. For a database that stays free indefinitely, use **Neon** or **Supabase** instead, and point Render at it.

1. **Database — [Neon](https://neon.tech)** (free forever tier)
   - Create a project, copy the connection string
2. **Backend — [Render](https://render.com)**
   - New Web Service → connect your GitHub repo → root directory `backend`
   - Build command: `pip install -r requirements.txt`
   - Start command: `gunicorn config.wsgi`
   - Add environment variables: `SECRET_KEY`, `DEBUG=False`, `ALLOWED_HOSTS=<your-render-domain>`, `DATABASE_URL=<your Neon connection string>`, `CORS_ALLOWED_ORIGINS=<your Vercel domain>`
   - Note: free web services spin down after 15 min idle — first request after a break takes ~30-60s
3. **Frontend — [Vercel](https://vercel.com)**
   - Import the repo → root directory `frontend`
   - Framework preset: Vite
   - Environment variable: `VITE_API_BASE_URL=https://<your-render-domain>/api`

## Tech stack

Django · Django REST Framework · PostgreSQL · JWT (djangorestframework-simplejwt) · React · React Router · Axios
