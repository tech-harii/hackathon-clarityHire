"""Applicants API (SQLite)."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_sqlite_session
from app.models.sqlite_models import Applicant
from app.models.schemas import ApplicantCreate, ApplicantResponse

router = APIRouter(prefix="/applicants", tags=["applicants"])


@router.get("", response_model=list[ApplicantResponse])
async def list_applicants(
    job_id: int | None = None,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """List applicants, optionally filtered by job_id."""
    q = select(Applicant).order_by(Applicant.created_at.desc())
    if job_id is not None:
        q = q.where(Applicant.job_id == job_id)
    result = await session.execute(q)
    return result.scalars().all()


@router.post("", response_model=ApplicantResponse, status_code=201)
async def create_applicant(
    payload: ApplicantCreate,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Create an applicant for a job."""
    applicant = Applicant(
        job_id=payload.job_id,
        name=payload.name,
        email=payload.email,
        resume_summary=payload.resume_summary,
    )
    session.add(applicant)
    await session.flush()
    await session.refresh(applicant)
    return applicant


@router.get("/{applicant_id}", response_model=ApplicantResponse)
async def get_applicant(
    applicant_id: int,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Get an applicant by ID."""
    result = await session.execute(select(Applicant).where(Applicant.id == applicant_id))
    applicant = result.scalar_one_or_none()
    if not applicant:
        raise HTTPException(status_code=404, detail="Applicant not found")
    return applicant
