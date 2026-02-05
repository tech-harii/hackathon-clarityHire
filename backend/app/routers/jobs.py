"""Jobs API (SQLite)."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_sqlite_session
from app.models.sqlite_models import Job
from app.models.schemas import JobCreate, JobResponse

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.get("", response_model=list[JobResponse])
async def list_jobs(session: AsyncSession = Depends(get_sqlite_session)):
    """List all jobs."""
    result = await session.execute(select(Job).order_by(Job.created_at.desc()))
    return result.scalars().all()


@router.post("", response_model=JobResponse, status_code=201)
async def create_job(
    payload: JobCreate,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Create a new job."""
    job = Job(
        title=payload.title,
        department=payload.department,
        description=payload.description,
        location=payload.location,
        job_type=payload.job_type,
        company_logo=payload.company_logo,
        tech_stack=payload.tech_stack,
    )
    session.add(job)
    await session.flush()
    await session.refresh(job)
    return job


@router.get("/{job_id}", response_model=JobResponse)
async def get_job(
    job_id: int,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Get a job by ID."""
    result = await session.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.delete("/{job_id}", status_code=204)
async def delete_job(
    job_id: int,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Delete a job."""
    result = await session.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    await session.delete(job)
