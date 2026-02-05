"""Admin router for user management."""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from pydantic import BaseModel
from typing import List

from app.database import get_sqlite_session
from app.models.sqlite_models import UserDetail

router = APIRouter(prefix="/admin", tags=["admin"])


class UserResponse(BaseModel):
    registration_numb: int
    userName: str
    first_name: str
    last_name: str
    email_id: str | None = None
    privilege: str
    gender: str | None = None
    country: str | None = None

    model_config = {"from_attributes": True}


class CreateUserRequest(BaseModel):
    userName: str
    password: str
    first_name: str
    last_name: str
    email_id: str | None = None
    privilege: str = "Candidate"


class DeleteUserResponse(BaseModel):
    success: bool
    message: str


class UpdateUserRequest(BaseModel):
    userName: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    email_id: str | None = None
    privilege: str | None = None
    gender: str | None = None
    country: str | None = None


@router.get("/users", response_model=List[UserResponse])
async def get_all_users(session: AsyncSession = Depends(get_sqlite_session)):
    """Get all users."""
    result = await session.execute(select(UserDetail))
    return result.scalars().all()


@router.post("/users", response_model=UserResponse, status_code=201)
async def create_user(req: CreateUserRequest, session: AsyncSession = Depends(get_sqlite_session)):
    """Create a new user."""
    existing = await session.execute(select(UserDetail).where(UserDetail.userName == req.userName))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Username already exists")
    
    user = UserDetail(
        userName=req.userName,
        password=req.password,
        first_name=req.first_name,
        last_name=req.last_name,
        email_id=req.email_id,
        privilege=req.privilege,
    )
    session.add(user)
    await session.flush()
    await session.refresh(user)
    return user


@router.delete("/users/{registration_numb}", response_model=DeleteUserResponse)
async def delete_user(registration_numb: int, session: AsyncSession = Depends(get_sqlite_session)):
    """Delete a user by registration number."""
    result = await session.execute(select(UserDetail).where(UserDetail.registration_numb == registration_numb))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    await session.execute(delete(UserDetail).where(UserDetail.registration_numb == registration_numb))
    await session.commit()
    return DeleteUserResponse(success=True, message=f"User {registration_numb} deleted")


@router.put("/users/{registration_numb}", response_model=UserResponse)
async def update_user(
    registration_numb: int,
    req: UpdateUserRequest,
    session: AsyncSession = Depends(get_sqlite_session)
):
    """Update a user by registration number."""
    result = await session.execute(select(UserDetail).where(UserDetail.registration_numb == registration_numb))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if req.userName is not None:
        existing = await session.execute(select(UserDetail).where(UserDetail.userName == req.userName, UserDetail.registration_numb != registration_numb))
        if existing.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="Username already exists")
        user.userName = req.userName
    
    if req.first_name is not None:
        user.first_name = req.first_name
    if req.last_name is not None:
        user.last_name = req.last_name
    if req.email_id is not None:
        user.email_id = req.email_id
    if req.privilege is not None:
        user.privilege = req.privilege
    if req.gender is not None:
        user.gender = req.gender
    if req.country is not None:
        user.country = req.country
    
    await session.flush()
    await session.refresh(user)
    return user
