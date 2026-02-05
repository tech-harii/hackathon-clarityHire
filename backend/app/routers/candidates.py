"""Candidates API (SQLite)."""
from fastapi import APIRouter, HTTPException, Query, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from typing import Optional

from app.database import get_sqlite_session
from app.models.sqlite_models import JobApplication, Job, UserDetail
from app.models.schemas import JobResponse

router = APIRouter(prefix="/candidates", tags=["candidates"])


@router.get("")
async def search_candidates(
    first_name: Optional[str] = None,
    last_name: Optional[str] = None,
    technology: Optional[str] = None,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Search candidates by first name, last name, or technology stack."""
    query = select(UserDetail).where(UserDetail.privilege == "Candidate")
    
    if first_name:
        query = query.where(UserDetail.first_name.ilike(f"%{first_name}%"))
    if last_name:
        query = query.where(UserDetail.last_name.ilike(f"%{last_name}%"))
    
    result = await session.execute(query)
    candidates = result.scalars().all()
    
    candidate_list = []
    for user in candidates:
        app_result = await session.execute(
            select(JobApplication)
            .where(JobApplication.registration_numb == user.registration_numb)
        )
        applications = app_result.scalars().all()
        
        apps = []
        for app in applications:
            job_result = await session.execute(select(Job).where(Job.id == app.job_id))
            job = job_result.scalar_one_or_none()
            apps.append({
                "id": app.id,
                "job_id": app.job_id,
                "job_title": job.title if job else None,
                "department": job.department if job else None,
                "status": app.status,
                "applied_at": app.applied_at.isoformat() if app.applied_at else None,
                "assessment_completed": app.assessment_completed,
                "technical_score": app.technical_score,
                "psychometric_score": app.psychometric_score,
                "overall_score": app.overall_score,
            })
        
        candidate_list.append({
            "registration_numb": user.registration_numb,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "email_id": user.email_id,
            "gender": user.gender,
            "applications": apps,
        })
    
    return candidate_list


@router.get("/analytics")
async def get_candidate_analytics(
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Get analytics on candidate assessments."""
    all_apps_result = await session.execute(select(JobApplication))
    all_apps = all_apps_result.scalars().all()
    
    total_applications = len(all_apps)
    completed_assessments = len([a for a in all_apps if a.assessment_completed])
    pending_assessments = total_applications - completed_assessments
    
    apps_with_scores = [a for a in all_apps if a.overall_score is not None]
    avg_score = sum(a.overall_score for a in apps_with_scores) / len(apps_with_scores) if apps_with_scores else 0
    
    return {
        "total_applications": total_applications,
        "completed_assessments": completed_assessments,
        "pending_assessments": pending_assessments,
        "average_score": round(avg_score, 2),
    }


@router.get("/by-technology")
async def get_candidates_by_technology(
    technology: str = Query(...),
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Get candidates who applied for jobs in a specific technology/department."""
    job_result = await session.execute(
        select(Job).where(Job.department.ilike(f"%{technology}%"))
    )
    jobs = job_result.scalars().all()
    
    job_ids = [job.id for job in jobs]
    
    if not job_ids:
        return []
    
    app_result = await session.execute(
        select(JobApplication).where(JobApplication.job_id.in_(job_ids))
    )
    applications = app_result.scalars().all()
    
    candidate_ids = list(set(app.registration_numb for app in applications))
    
    user_result = await session.execute(
        select(UserDetail).where(UserDetail.registration_numb.in_(candidate_ids))
    )
    candidates = user_result.scalars().all()
    
    return [
        {
            "registration_numb": user.registration_numb,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "email_id": user.email_id,
            "applied_jobs": [
                {
                    "job_id": app.job_id,
                    "job_title": next((j.title for j in jobs if j.id == app.job_id), None),
                    "status": app.status,
                    "assessment_completed": app.assessment_completed,
                }
                for app in applications if app.registration_numb == user.registration_numb
            ],
        }
        for user in candidates
    ]
