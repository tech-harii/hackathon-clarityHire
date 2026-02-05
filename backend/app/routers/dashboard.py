from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

# Candidate model for table view
class Candidate(BaseModel):
    id: str
    first_name: str
    last_name: str
    email: str
    location: str
    technical_score: float
    psychomatic_score: float
    resume_jd_score: float
    ai_summary_url: str
    final_recommendation: str
    overall_score: float


class PagedCandidates(BaseModel):
    items: List[Candidate]
    total: int
    page: int
    size: int


# Static sample data (in lieu of a full database for demo/testing)
candidates_data = [
    {
        "id": "CR-1001",
        "first_name": "Alice",
        "last_name": "Chen",
        "email": "alice.chen@example.com",
        "location": "Remote",
        "technical_score": 0.92,
        "psychomatic_score": 0.88,
        "resume_jd_score": 88,
        "ai_summary_url": "/dashboard/candidates/CR-1001/ai-summary",
        "final_recommendation": "Hire",
        "overall_score": 0.92,
    },
    {
        "id": "CR-1002",
        "first_name": "Ben",
        "last_name": "Nguyen",
        "email": "ben.nguyen@example.com",
        "location": "New York, NY",
        "technical_score": 0.85,
        "psychomatic_score": 0.82,
        "resume_jd_score": 82,
        "ai_summary_url": "/dashboard/candidates/CR-1002/ai-summary",
        "final_recommendation": "On-Hold",
        "overall_score": 0.84,
    },
    {
        "id": "CR-1003",
        "first_name": "Carla",
        "last_name": "Ibrahim",
        "email": "carla. Ibrahim@example.com",
        "location": "Remote",
        "technical_score": 0.78,
        "psychomatic_score": 0.79,
        "resume_jd_score": 75,
        "ai_summary_url": "/dashboard/candidates/CR-1003/ai-summary",
        "final_recommendation": "No-Hire",
        "overall_score": 0.77,
    },
    {
        "id": "CR-1004",
        "first_name": "Diego",
        "last_name": "Mendoza",
        "email": "diego.mendoza@example.com",
        "location": "Austin, TX",
        "technical_score": 0.9,
        "psychomatic_score": 0.86,
        "resume_jd_score": 87,
        "ai_summary_url": "/dashboard/candidates/CR-1004/ai-summary",
        "final_recommendation": "Hire",
        "overall_score": 0.89,
    },
    {
        "id": "CR-1005",
        "first_name": "Fatima",
        "last_name": "Khan",
        "email": "fatima.khan@example.com",
        "location": "London, UK",
        "technical_score": 0.82,
        "psychomatic_score": 0.8,
        "resume_jd_score": 78,
        "ai_summary_url": "/dashboard/candidates/CR-1005/ai-summary",
        "final_recommendation": "On-Hold",
        "overall_score": 0.8,
    },
    {
        "id": "CR-1006",
        "first_name": "Hiro",
        "last_name": "Tanaka",
        "email": "hiro.tanaka@example.com",
        "location": "Tokyo, JP",
        "technical_score": 0.88,
        "psychomatic_score": 0.85,
        "resume_jd_score": 83,
        "ai_summary_url": "/dashboard/candidates/CR-1006/ai-summary",
        "final_recommendation": "Hire",
        "overall_score": 0.86,
    },
    {
        "id": "CR-1007",
        "first_name": "Ilya",
        "last_name": "Volkov",
        "email": "ilya.volkov@example.com",
        "location": "Moscow, RU",
        "technical_score": 0.74,
        "psychomatic_score": 0.78,
        "resume_jd_score": 70,
        "ai_summary_url": "/dashboard/candidates/CR-1007/ai-summary",
        "final_recommendation": "Rejected",
        "overall_score": 0.75,
    },
    {
        "id": "CR-1008",
        "first_name": "Jae",
        "last_name": "Kim",
        "email": "jae.kim@example.com",
        "location": "Seoul, KR",
        "technical_score": 0.91,
        "psychomatic_score": 0.9,
        "resume_jd_score": 90,
        "ai_summary_url": "/dashboard/candidates/CR-1008/ai-summary",
        "final_recommendation": "Hire",
        "overall_score": 0.92,
    },
    {
        "id": "CR-1009",
        "first_name": "Maria",
        "last_name": "Gonzalez",
        "email": "maria.gonzalez@example.com",
        "location": "Madrid, ES",
        "technical_score": 0.8,
        "psychomatic_score": 0.82,
        "resume_jd_score": 76,
        "ai_summary_url": "/dashboard/candidates/CR-1009/ai-summary",
        "final_recommendation": "Hire",
        "overall_score": 0.81,
    }
]

@router.get("/candidates", response_model=PagedCandidates)
async def get_candidates(page: int = 1, size: int = 5):
    total = len(candidates_data)
    start = (page - 1) * size
    end = start + size
    items = [Candidate(**c) for c in candidates_data[start:end]]
    return {"items": items, "total": total, "page": page, "size": size}


@router.get("/candidates/{id}/ai-summary")
async def ai_summary(id: str):
    # Simple static AI summary placeholder
    for c in candidates_data:
        if c["id"] == id:
            return {"summary": f"AI-generated summary for {c['first_name']} {c['last_name']}."}
    return {"summary": "Not found"}


class TechStat(BaseModel):
    tech: str
    count: int


@router.get("/tech-stats", response_model=List[TechStat])
async def tech_stats():
    majors = ["Java", "DOT NET", "Python", "Data Analytics", "AI"]
    counts = {k: 0 for k in majors}
    for c in candidates_data:
        stack = c.get("tech_stack", [])
        for t in majors:
            # simple contains-based counting
            if any((s.lower() == t.lower()) or (t.lower() in s.lower()) for s in stack):
                counts[t] = counts.get(t, 0) + 1
    return [TechStat(tech=k, count=v) for k, v in counts.items()]
