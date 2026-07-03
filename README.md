# Library Management System

Full-stack library management application with a **Next.js** frontend and **FastAPI** backend.

## Project Structure

```
library managnment/
├── backend/          # FastAPI REST API (JSON storage)
└── frontend/         # Next.js App Router UI
```

## Features

- Books, members, categories, borrow/return workflows
- Dashboard, analytics, and reports
- Cover image & PDF upload for books
- Global search, dark mode, responsive UI
- REST API with Swagger docs at `/docs`

## Quick Start

### Backend (port 8001 recommended)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

API docs: http://127.0.0.1:8001/docs

### Frontend (port 3000)

```powershell
cd frontend
npm install
copy .env.example .env.local
npm run dev
```

App: http://localhost:3000

### Environment

`frontend/.env.local`:

```
API_URL=http://127.0.0.1:8001
NEXT_PUBLIC_API_URL=/api
```

The frontend proxies `/api/*` to the backend.

## Tech Stack

| Layer | Stack |
|-------|--------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS, TanStack Table, Recharts |
| Backend | FastAPI, Pydantic v2, Uvicorn, JSON file storage |

## License

MIT
