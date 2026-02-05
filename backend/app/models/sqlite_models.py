"""SQLAlchemy models for SQLite (relational data)."""
from datetime import datetime
from sqlalchemy import String, Text, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.sqlite import Base


class Job(Base):
    """Job posting stored in SQLite."""

    __tablename__ = "jobs"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    department: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    location: Mapped[str] = mapped_column(String(100), nullable=True, default="Remote")
    job_type: Mapped[str] = mapped_column(String(50), nullable=True, default="Full-time")
    company_logo: Mapped[str] = mapped_column(String(500), nullable=True, default="")
    tech_stack: Mapped[str] = mapped_column(Text, nullable=True, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    applicants: Mapped[list["Applicant"]] = relationship("Applicant", back_populates="job")


class Applicant(Base):
    """Applicant linked to a job (SQLite)."""

    __tablename__ = "applicants"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    email: Mapped[str] = mapped_column(String(200), nullable=False)
    resume_summary: Mapped[str] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    job: Mapped["Job"] = relationship("Job", back_populates="applicants")


class JobApplication(Base):
    """Job applications by candidates."""

    __tablename__ = "job_applications"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.id"), nullable=False)
    registration_numb: Mapped[int] = mapped_column(ForeignKey("user_details.registration_numb"), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="Applied")
    applied_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    
    assessment_completed: Mapped[bool] = mapped_column(default=False)
    technical_score: Mapped[float] = mapped_column(default=0.0)
    psychometric_score: Mapped[float] = mapped_column(default=0.0)
    overall_score: Mapped[float] = mapped_column(default=0.0)
    assessment_completed_at: Mapped[datetime] = mapped_column(nullable=True)

    job: Mapped["Job"] = relationship("Job")


class UserDetail(Base):
    """User details for login and registration (SQLite)."""

    __tablename__ = "user_details"

    registration_numb: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    userName: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)
    password: Mapped[str] = mapped_column(String(200), nullable=False)
    first_name: Mapped[str] = mapped_column(String(100), nullable=False)
    last_name: Mapped[str] = mapped_column(String(100), nullable=False)
    email_id: Mapped[str] = mapped_column(String(200), nullable=True)
    country: Mapped[str] = mapped_column(String(100), nullable=True)
    privilege: Mapped[str] = mapped_column(String(50), nullable=False, default="Candidate")
    gender: Mapped[str] = mapped_column(String(20), nullable=True)
    profile_photo_id: Mapped[str] = mapped_column(String(100), nullable=True)
    resume_id: Mapped[str] = mapped_column(String(100), nullable=True)
