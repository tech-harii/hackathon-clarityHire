"""Job Applications API (SQLite)."""
from fastapi import APIRouter, HTTPException, Query, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime

from app.database import get_sqlite_session
from app.models.sqlite_models import JobApplication, Job, UserDetail
from app.models.schemas import JobApplicationRequest, JobApplicationResponse, JobResponse

router = APIRouter(prefix="/applications", tags=["applications"])


@router.post("", response_model=JobApplicationResponse, status_code=201)
async def apply_for_job(
    payload: JobApplicationRequest,
    registration_numb: int = Query(...),
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Apply for a job."""
    job_result = await session.execute(select(Job).where(Job.id == payload.job_id))
    job = job_result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    user_result = await session.execute(select(UserDetail).where(UserDetail.registration_numb == registration_numb))
    user = user_result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    existing = await session.execute(
        select(JobApplication).where(
            JobApplication.job_id == payload.job_id,
            JobApplication.registration_numb == registration_numb
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Already applied for this job")
    
    application = JobApplication(
        job_id=payload.job_id,
        registration_numb=registration_numb,
        status="Applied",
        applied_at=datetime.utcnow(),
    )
    session.add(application)
    await session.flush()
    await session.refresh(application)
    
    return JobApplicationResponse(
        id=application.id,
        job_id=application.job_id,
        registration_numb=application.registration_numb,
        status=application.status,
        applied_at=application.applied_at,
        job=JobResponse(
            id=job.id,
            title=job.title,
            department=job.department,
            description=job.description,
            location=job.location,
            job_type=job.job_type,
            company_logo=job.company_logo,
            tech_stack=job.tech_stack,
            created_at=job.created_at,
            updated_at=job.updated_at,
        ),
    )


@router.get("", response_model=list[JobApplicationResponse])
async def get_my_applications(
    registration_numb: int = Query(...),
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Get all applications for a user."""
    result = await session.execute(
        select(JobApplication)
        .where(JobApplication.registration_numb == registration_numb)
        .order_by(JobApplication.applied_at.desc())
    )
    applications = result.scalars().all()
    
    response_list = []
    for app in applications:
        job_result = await session.execute(select(Job).where(Job.id == app.job_id))
        job = job_result.scalar_one_or_none()
        response_list.append(JobApplicationResponse(
            id=app.id,
            job_id=app.job_id,
            registration_numb=app.registration_numb,
            status=app.status,
            applied_at=app.applied_at,
            job=JobResponse(
                id=job.id,
                title=job.title,
                department=job.department,
                description=job.description,
                location=job.location,
                job_type=job.job_type,
                company_logo=job.company_logo,
                tech_stack=job.tech_stack,
                created_at=job.created_at,
                updated_at=job.updated_at,
            ) if job else None,
        ))
    
    return response_list


@router.get("/{job_id}/status")
async def get_application_status(
    job_id: int,
    registration_numb: int = Query(...),
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Check if user has applied for a job."""
    result = await session.execute(
        select(JobApplication).where(
            JobApplication.job_id == job_id,
            JobApplication.registration_numb == registration_numb
        )
    )
    application = result.scalar_one_or_none()
    if application:
        return {
            "has_applied": True, 
            "status": application.status,
            "assessment_completed": application.assessment_completed,
            "overall_score": application.overall_score
        }
    return {"has_applied": False}


@router.delete("/{job_id}", status_code=204)
async def withdraw_application(
    job_id: int,
    registration_numb: int = Query(...),
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Withdraw an application."""
    result = await session.execute(
        select(JobApplication).where(
            JobApplication.job_id == job_id,
            JobApplication.registration_numb == registration_numb
        )
    )
    application = result.scalar_one_or_none()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    await session.delete(application)
    await session.commit()


@router.get("/detail/{application_id}")
async def get_application_detail(
    application_id: int,
    registration_numb: int = Query(...),
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Get detailed application info including assessment status."""
    result = await session.execute(
        select(JobApplication).where(
            JobApplication.id == application_id,
            JobApplication.registration_numb == registration_numb
        )
    )
    app = result.scalar_one_or_none()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    
    job_result = await session.execute(select(Job).where(Job.id == app.job_id))
    job = job_result.scalar_one_or_none()
    
    return {
        "id": app.id,
        "job_id": app.job_id,
        "registration_numb": app.registration_numb,
        "status": app.status,
        "applied_at": app.applied_at,
        "assessment_completed": app.assessment_completed,
        "technical_score": app.technical_score,
        "psychometric_score": app.psychometric_score,
        "overall_score": app.overall_score,
        "assessment_completed_at": app.assessment_completed_at,
        "job": {
            "id": job.id,
            "title": job.title,
            "department": job.department,
            "description": job.description,
        } if job else None
    }
