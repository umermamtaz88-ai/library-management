# Library Management System

A full-stack library management application with a **FastAPI** backend and **Next.js** frontend.

## Project structure

```
library-management/
├── backend/     # FastAPI REST API (JSON file storage)
└── frontend/    # Next.js App Router UI
```

## Features

- Books, members, categories, borrow/return workflows
- Dashboard and analytics
- Book cover image upload
- Book PDF upload
- Light / dark theme
- Global search

## Prerequisites

- Node.js 18+
- Python 3.11+
- npm

## Backend setup

```bash
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

API docs: http://127.0.0.1:8001/docs

## Frontend setup

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

App: http://localhost:3000

Configure `API_URL` in `frontend/.env.local` to match your backend (default proxy target: `http://127.0.0.1:8001`).

## API overview

| Endpoint | Description |
|----------|-------------|
| `GET /health` | Health check |
| `GET /dashboard` | Library statistics |
| `/books` | Books CRUD + cover/PDF upload |
| `/members` | Members CRUD |
| `/categories` | Categories CRUD |
| `/borrow` | Borrow records + return |

## Tech stack

**Backend:** FastAPI, Pydantic, Uvicorn  
**Frontend:** Next.js 16, TypeScript, Tailwind CSS, TanStack Table, Recharts, React Hook Form, Zod

## License

MIT
