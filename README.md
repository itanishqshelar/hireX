# HireX — Agentic Job Search Platform

> Upload your resume. Let AI find, rank, and prepare you for jobs.

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 15, Tailwind CSS, shadcn/ui |
| Backend | FastAPI, Python 3.11+ |
| AI | Gemini 2.0 Flash |
| Database | Supabase (Postgres + Auth + Storage) |
| Job Sources | Remotive API, Arbeitnow API |

## Project Structure

```
hireX/
├── frontend/          # Next.js app
├── backend/           # FastAPI app
│   ├── agents/        # AI agents (resume, search, ranking, opportunity)
│   ├── routers/       # API endpoints
│   ├── services/      # Gemini + Supabase clients
│   └── models/        # Pydantic schemas
└── supabase/
    └── schema.sql     # Database schema
```

## Setup

### 1. Clone & configure env

```bash
cp .env.example .env
# Fill in GEMINI_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_KEY
```

### 2. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
uvicorn backend.main:app --reload
# Runs on http://localhost:8000
# Docs at http://localhost:8000/docs
```

### 3. Frontend

```bash
cd frontend
cp ../.env.example .env.local
# Fill in NEXT_PUBLIC_* values
npm install
npx shadcn@latest init       # choose defaults
npx shadcn@latest add button card badge tabs dialog progress
npm run dev
# Runs on http://localhost:3000
```

### 4. Supabase

- Create a project at supabase.com
- Run `supabase/schema.sql` in the SQL editor
- Enable Storage and create a bucket named `resumes`

## API Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/resume/upload` | Upload PDF/DOCX, returns structured profile |
| POST | `/resume/ats-score` | Score resume against a job description |
| POST | `/jobs/search` | Search + rank jobs for a profile |
| POST | `/jobs/match` | Score a single job against a profile |
| POST | `/jobs/opportunities` | Discover roles user hasn't considered |
| POST | `/jobs/interview-prep` | Generate interview questions |
| POST | `/cover-letter/generate` | Generate personalized cover letter |
| GET  | `/applications/{user_id}` | Get saved applications |
| POST | `/applications/` | Save an application |
| PATCH| `/applications/{id}/status` | Update Kanban status |

## Demo Flow (3 min)

1. Upload resume → profile extracted
2. Click **Find Jobs** → AI searches Remotive + Arbeitnow
3. Jobs ranked by match % with skill gap shown
4. Open job → generate cover letter in one click
5. Generate interview questions
6. Save to Kanban tracker
