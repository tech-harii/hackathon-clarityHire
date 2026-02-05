"""Assessments API (SQLite)."""
from fastapi import APIRouter, HTTPException, Query, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime

from app.database import get_sqlite_session
from app.models.sqlite_models import JobApplication, UserDetail
from app.models.schemas import (
    AssessmentStartRequest, AssessmentStartResponse, AssessmentQuestion,
    AssessmentSubmitRequest, AssessmentSubmitResponse, AssessmentResponse,
)

router = APIRouter(prefix="/assessments", tags=["assessments"])


def generate_questions():
    tech = [
        {"id":"q_t1", "category":"Technical", "prompt":"Explain the difference between an array and a linked list.", "options":["Array","Linked List","Hash Table","Graph"], "correctIndex":0},
        {"id":"q_t2", "category":"Technical", "prompt":"What is Big-O time complexity of binary search?", "options":["O(1)","O(log n)","O(n)","O(n log n)"], "correctIndex":1},
        {"id":"q_t3", "category":"Technical", "prompt":"Describe normalization in relational databases and why it is useful.", "options":["No normalization","Partial normalization","Normalization to reduce redundancy","Denormalization"], "correctIndex":2},
        {"id":"q_t4", "category":"Technical", "prompt":"How would you optimize a SQL query with large datasets?", "options":["Add indexes","Increase cache","Avoid joins","All of the above"], "correctIndex":3},
        {"id":"q_t5", "category":"Technical", "prompt":"Explain BFS vs DFS.", "options":["BFS uses queue, DFS uses stack","BFS uses stack, DFS uses queue","Both same","None"], "correctIndex":0}
    ]
    psych = [
        {"id":"q_p1", "category":"Psychometric", "prompt":"I enjoy solving problems under time pressure.", "options":["Strongly Disagree","Disagree","Neutral","Agree"], "correctIndex":3},
        {"id":"q_p2", "category":"Psychometric", "prompt":"I prefer teamwork over working alone.", "options":["Strongly Disagree","Disagree","Neutral","Agree"], "correctIndex":3},
        {"id":"q_p3", "category":"Psychometric", "prompt":"I adapt quickly to changing requirements.", "options":["Strongly Disagree","Disagree","Neutral","Agree"], "correctIndex":3},
        {"id":"q_p4", "category":"Psychometric", "prompt":"I prefer tasks with clear metrics and feedback.", "options":["Strongly Disagree","Disagree","Neutral","Agree"], "correctIndex":3},
        {"id":"q_p5", "category":"Psychometric", "prompt":"I am comfortable with ambiguity when solving problems.", "options":["Strongly Disagree","Disagree","Neutral","Agree"], "correctIndex":3}
    ]
    return tech + psych


@router.get("/questions")
async def get_questions():
    """Get all assessment questions."""
    questions = generate_questions()
    return {"questions": [AssessmentQuestion(**q) for q in questions]}


@router.post("/start", response_model=AssessmentStartResponse)
async def start_assessment(payload: AssessmentStartRequest):
    """Start assessment for a job application."""
    questions = generate_questions()
    return AssessmentStartResponse(
        job_application_id=payload.job_application_id,
        questions=[AssessmentQuestion(**q) for q in questions]
    )


@router.post("/submit", response_model=AssessmentSubmitResponse)
async def submit_assessment(
    payload: AssessmentSubmitRequest,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Submit assessment and store scores."""
    app_result = await session.execute(
        select(JobApplication).where(JobApplication.id == payload.job_application_id)
    )
    app = app_result.scalar_one_or_none()
    if not app:
        raise HTTPException(status_code=404, detail="Job application not found")
    
    questions = generate_questions()
    tech_ids = ["q_t1", "q_t2", "q_t3", "q_t4", "q_t5"]
    psych_ids = ["q_p1", "q_p2", "q_p3", "q_p4", "q_p5"]
    
    tech_correct = 0
    psych_correct = 0
    
    question_map = {q["id"]: q for q in questions}
    
    for ans in payload.answers:
        q = question_map.get(ans.question_id)
        if not q:
            continue
        if ans.question_id in tech_ids:
            if ans.answer_index == q["correctIndex"]:
                tech_correct += 1
        elif ans.question_id in psych_ids:
            if ans.answer_index == q["correctIndex"]:
                psych_correct += 1
    
    tech_score = tech_correct / len(tech_ids) if tech_ids else 0
    psych_score = psych_correct / len(psych_ids) if psych_ids else 0
    overall_score = (tech_score * 0.5 + psych_score * 0.5) * 100
    passed = overall_score >= 50
    
    app.assessment_completed = True
    app.technical_score = tech_score
    app.psychometric_score = psych_score
    app.overall_score = overall_score
    app.assessment_completed_at = datetime.utcnow()
    app.status = "Under Review"
    
    await session.commit()
    
    return AssessmentSubmitResponse(
        technical_score=tech_score,
        psychometric_score=psych_score,
        overall_score=overall_score,
        passed=passed
    )


@router.get("/result/{job_application_id}", response_model=AssessmentResponse)
async def get_assessment_result(
    job_application_id: int,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Get assessment result for a job application."""
    result = await session.execute(
        select(JobApplication).where(JobApplication.id == job_application_id)
    )
    app = result.scalar_one_or_none()
    if not app:
        raise HTTPException(status_code=404, detail="Job application not found")
    
    if not app.assessment_completed:
        raise HTTPException(status_code=400, detail="Assessment not completed")
    
    return AssessmentResponse(
        id=app.id,
        job_application_id=app.id,
        registration_numb=app.registration_numb,
        technical_score=app.technical_score or 0,
        psychometric_score=app.psychometric_score or 0,
        overall_score=app.overall_score or 0,
        completed_at=app.assessment_completed_at or datetime.utcnow()
    )
