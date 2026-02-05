"""Pydantic schemas for API request/response."""
from datetime import datetime
from pydantic import BaseModel, EmailStr


# ----- Jobs (SQLite) -----
class JobBase(BaseModel):
    title: str
    department: str
    description: str
    location: str = "Remote"
    job_type: str = "Full-time"
    company_logo: str = ""
    tech_stack: str = ""


class JobCreate(JobBase):
    pass


class JobResponse(JobBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# ----- Applicants (SQLite) -----
class ApplicantBase(BaseModel):
    name: str
    email: EmailStr
    resume_summary: str | None = None


class ApplicantCreate(ApplicantBase):
    job_id: int


class ApplicantResponse(ApplicantBase):
    id: int
    job_id: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ----- Documents (MongoDB) -----
class DocumentCreate(BaseModel):
    collection_name: str
    data: dict


class DocumentResponse(BaseModel):
    id: str
    collection_name: str
    data: dict


# ----- Auth / User details (SQLite) -----
class LoginRequest(BaseModel):
    userName: str
    password: str


class LoginResponse(BaseModel):
    registration_numb: int
    userName: str
    first_name: str
    last_name: str
    privilege: str
    gender: str | None = None
    profile_photo_id: str | None = None


class RegisterRequest(BaseModel):
    first_name: str
    last_name: str
    email_id: str
    password: str
    country: str
    gender: str | None = None


class UserDetailResponse(BaseModel):
    registration_numb: int
    userName: str
    first_name: str
    last_name: str
    email_id: str | None = None
    country: str | None = None
    privilege: str
    gender: str | None = None
    profile_photo_id: str | None = None
    resume_id: str | None = None

    model_config = {"from_attributes": True}


class UserUpdateRequest(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    email_id: str | None = None
    gender: str | None = None


# ----- Job Applications -----
class JobApplicationRequest(BaseModel):
    job_id: int


class JobApplicationResponse(BaseModel):
    id: int
    job_id: int
    registration_numb: int
    status: str
    applied_at: datetime
    job: JobResponse | None = None

    model_config = {"from_attributes": True}


# ----- Assessment -----
class AssessmentQuestion(BaseModel):
    id: str
    category: str
    prompt: str
    options: list[str]
    correctIndex: int


class AssessmentStartRequest(BaseModel):
    job_application_id: int


class AssessmentStartResponse(BaseModel):
    job_application_id: int
    questions: list[AssessmentQuestion]


class AssessmentAnswer(BaseModel):
    question_id: str
    answer_index: int


class AssessmentSubmitRequest(BaseModel):
    job_application_id: int
    registration_numb: int
    time_spent: int
    answers: list[AssessmentAnswer]


class AssessmentSubmitResponse(BaseModel):
    technical_score: float
    psychometric_score: float
    overall_score: float
    passed: bool


class AssessmentResponse(BaseModel):
    id: int
    job_application_id: int
    registration_numb: int
    technical_score: float
    psychometric_score: float
    overall_score: float
    completed_at: datetime

    model_config = {"from_attributes": True}
