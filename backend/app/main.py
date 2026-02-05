"""clarityHire FastAPI application."""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_sqlite, init_mongodb
from app.database.seed import seed_user_details, seed_jobs
from app.routers import jobs, applicants, documents, auth, dashboard, assessments, admin, applications, candidates


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup: init DBs. Shutdown: cleanup."""
    try:
        await init_sqlite()
        await seed_user_details()
        await seed_jobs()
        print("SQLite initialized successfully")
    except Exception as e:
        print(f"Error: SQLite initialization failed: {e}")
    
    # MongoDB is optional - used only for document storage
    # Comment out if MongoDB is not available
    try:
        await init_mongodb()
    except Exception:
        pass  # MongoDB optional - silently skip if unavailable
    
    yield
    # Optional: close engine / mongo client here


app = FastAPI(
    title="clarityHire API",
    description="Backend for clarityHire: jobs (SQLite), applicants (SQLite), documents (MongoDB).",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(jobs.router, prefix=settings.api_prefix)
app.include_router(applicants.router, prefix=settings.api_prefix)
app.include_router(documents.router, prefix=settings.api_prefix)
app.include_router(auth.router, prefix=settings.api_prefix)
app.include_router(dashboard.router, prefix=settings.api_prefix)
app.include_router(assessments.router, prefix=settings.api_prefix)
app.include_router(admin.router, prefix=settings.api_prefix)
app.include_router(applications.router, prefix=settings.api_prefix)
app.include_router(candidates.router, prefix=settings.api_prefix)


@app.get("/health")
async def health():
    """Health check."""
    return {"status": "ok", "service": "clarityHire"}
