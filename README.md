# clarityHire

Full-stack hiring app: **React** frontend, **FastAPI** backend, **SQLite** and **MongoDB** databases.

## Structure

- **`frontend/`** — React (Vite + TypeScript), talks to backend via proxy.
- **`backend/`** — FastAPI (Python): jobs & applicants in SQLite, documents in MongoDB.

## Prerequisites

- **Node.js** 18+ and **npm** (for frontend)
- **Python** 3.11+ and **pip** (for backend)
- **MongoDB** running locally (default `mongodb://localhost:27017`) — optional if you only use SQLite features

## Quick start with Docker (recommended)

From the project root:

```bash
docker compose up --build
```

- **App**: http://localhost:3000 (frontend + API proxy)
- **MongoDB**: port 27017 (optional, for documents API)
- **SQLite**: persisted in Docker volume `backend_data`

Stop: `docker compose down`. Add `-v` to remove volumes (clears DBs).

## Quick start (local)

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # Windows
# source .venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API: http://127.0.0.1:8000  
Docs: http://127.0.0.1:8000/docs  

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173  

### 3. MongoDB (optional)

- Install and start MongoDB, or use Docker: `docker run -d -p 27017:27017 mongo`
- Documents API (`POST/GET /api/v1/documents`) uses MongoDB; jobs and applicants use SQLite only.

## Environment (backend)

Create `backend/.env` to override:

- `SQLITE_URL` — default: `sqlite+aiosqlite:///./clarity_hire.db`
- `MONGODB_URL` — default: `mongodb://localhost:27017`
- `MONGODB_DB_NAME` — default: `clarity_hire`
- `CORS_ORIGINS` — comma-separated origins (default includes `http://localhost:5173`)

## Features

- **Jobs** (SQLite): list, create, get, delete.
- **Applicants** (SQLite): list (optional filter by `job_id`), create, get.
- **Documents** (MongoDB): store/retrieve JSON documents by collection name.
- **Health**: `GET /health` for liveness.

Frontend: home, jobs list/detail, applicants list, add job, add applicant from job page.
