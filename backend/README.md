# clarityHire Backend

FastAPI app with SQLite (SQLAlchemy async) and MongoDB (Motor).

## Setup

```bash
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
```

## Run

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- API: http://127.0.0.1:8000
- OpenAPI: http://127.0.0.1:8000/docs

## DBs

- **SQLite**: `./clarity_hire.db` (created on first run). Used for jobs and applicants.
- **MongoDB**: ensure a server is running at `MONGODB_URL` (default `mongodb://localhost:27017`) for the documents API.
