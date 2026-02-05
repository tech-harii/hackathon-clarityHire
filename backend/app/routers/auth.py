"""Auth and user registration (SQLite user_details)."""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import base64

from app.database import get_sqlite_session
from app.models.sqlite_models import UserDetail
from app.models.schemas import (
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    UserDetailResponse,
    UserUpdateRequest,
)

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=LoginResponse)
async def login(
    payload: LoginRequest,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Validate userName and password; return user info."""
    result = await session.execute(
        select(UserDetail).where(UserDetail.userName == payload.userName)
    )
    user = result.scalar_one_or_none()
    if not user or user.password != payload.password:
        raise HTTPException(status_code=401, detail="Invalid user name or password")
    return LoginResponse(
        registration_numb=user.registration_numb,
        userName=user.userName,
        first_name=user.first_name,
        last_name=user.last_name,
        privilege=user.privilege,
        gender=user.gender,
        profile_photo_id=user.profile_photo_id,
    )


@router.post("/register", response_model=UserDetailResponse, status_code=201)
async def register(
    payload: RegisterRequest,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Create a new user (New Registration). userName derived from email_id."""
    base_name = payload.email_id.split("@")[0].replace(".", "_").lower()
    userName = base_name
    n = 0
    while True:
        result = await session.execute(select(UserDetail).where(UserDetail.userName == userName))
        if result.scalar_one_or_none() is None:
            break
        n += 1
        userName = f"{base_name}{n}"

    user = UserDetail(
        userName=userName,
        password=payload.password,
        first_name=payload.first_name,
        last_name=payload.last_name,
        email_id=payload.email_id,
        country=payload.country,
        gender=payload.gender,
    )
    session.add(user)
    await session.flush()
    await session.refresh(user)
    return UserDetailResponse(
        registration_numb=user.registration_numb,
        userName=user.userName,
        first_name=user.first_name,
        last_name=user.last_name,
        email_id=user.email_id,
        country=user.country,
        privilege=user.privilege,
        gender=user.gender,
        profile_photo_id=user.profile_photo_id,
    )


@router.get("/user/{registration_numb}", response_model=UserDetailResponse)
async def get_user(
    registration_numb: int,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Get user by registration number."""
    result = await session.execute(
        select(UserDetail).where(UserDetail.registration_numb == registration_numb)
    )
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserDetailResponse(
        registration_numb=user.registration_numb,
        userName=user.userName,
        first_name=user.first_name,
        last_name=user.last_name,
        email_id=user.email_id,
        country=user.country,
        privilege=user.privilege,
        gender=user.gender,
        profile_photo_id=user.profile_photo_id,
    )


@router.put("/user/{registration_numb}", response_model=UserDetailResponse)
async def update_user(
    registration_numb: int,
    payload: UserUpdateRequest,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Update user profile."""
    result = await session.execute(
        select(UserDetail).where(UserDetail.registration_numb == registration_numb)
    )
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if payload.first_name is not None:
        user.first_name = payload.first_name
    if payload.last_name is not None:
        user.last_name = payload.last_name
    if payload.email_id is not None:
        user.email_id = payload.email_id
    if payload.gender is not None:
        user.gender = payload.gender
    
    await session.flush()
    await session.refresh(user)
    return UserDetailResponse(
        registration_numb=user.registration_numb,
        userName=user.userName,
        first_name=user.first_name,
        last_name=user.last_name,
        email_id=user.email_id,
        country=user.country,
        privilege=user.privilege,
        gender=user.gender,
        profile_photo_id=user.profile_photo_id,
    )


@router.post("/user/{registration_numb}/photo")
async def upload_profile_photo(
    registration_numb: int,
    file: UploadFile = File(...),
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Upload profile photo and save to MongoDB, store ID in user record."""
    from app.database import get_mongodb
    from bson import ObjectId
    import base64
    
    result = await session.execute(
        select(UserDetail).where(UserDetail.registration_numb == registration_numb)
    )
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    try:
        db = get_mongodb()
    except RuntimeError:
        raise HTTPException(status_code=503, detail="MongoDB is not available. Photo upload is disabled.")
    
    content = await file.read()
    
    try:
        col = db["profile_photos"]
        doc = {
            "filename": file.filename,
            "content_type": file.content_type or "image/jpeg",
            "data": base64.b64encode(content).decode("utf-8"),
        }
        result = await col.insert_one(doc)
        
        user.profile_photo_id = str(result.inserted_id)
        await session.commit()
        
        return {"photo_id": str(result.inserted_id), "message": "Photo uploaded successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to upload photo: {str(e)}")


@router.get("/user/{registration_numb}/photo")
async def get_profile_photo(
    registration_numb: int,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Get profile photo from MongoDB."""
    from app.database import get_mongodb
    from bson import ObjectId
    from fastapi.responses import Response
    
    result = await session.execute(
        select(UserDetail).where(UserDetail.registration_numb == registration_numb)
    )
    user = result.scalar_one_or_none()
    if not user or not user.profile_photo_id:
        raise HTTPException(status_code=404, detail="Photo not found")
    
    try:
        db = get_mongodb()
    except RuntimeError:
        raise HTTPException(status_code=503, detail="MongoDB is not available.")
    
    col = db["profile_photos"]
    
    try:
        oid = ObjectId(user.profile_photo_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid photo ID")
    
    doc = await col.find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Photo not found")
    
    try:
        data = doc.get("data", "")
        if isinstance(data, str):
            data = base64.b64decode(data)
    except Exception:
        data = b""
    
    return Response(
        content=data,
        media_type=doc.get("content_type", "image/jpeg"),
    )


@router.post("/user/{registration_numb}/resume")
async def upload_resume(
    registration_numb: int,
    file: UploadFile = File(...),
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Upload resume and save to MongoDB, store ID in user record."""
    from app.database import get_mongodb
    from bson import ObjectId
    import base64
    
    result = await session.execute(
        select(UserDetail).where(UserDetail.registration_numb == registration_numb)
    )
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    try:
        db = get_mongodb()
    except RuntimeError:
        raise HTTPException(status_code=503, detail="MongoDB is not available. Resume upload is disabled.")
    
    content = await file.read()
    
    try:
        col = db["resumes"]
        doc = {
            "filename": file.filename,
            "content_type": file.content_type or "application/octet-stream",
            "data": base64.b64encode(content).decode("utf-8"),
        }
        result = await col.insert_one(doc)
        
        user.resume_id = str(result.inserted_id)
        await session.commit()
        
        return {"resume_id": str(result.inserted_id), "filename": file.filename, "message": "Resume uploaded successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to upload resume: {str(e)}")


@router.get("/user/{registration_numb}/resume")
async def get_resume(
    registration_numb: int,
    session: AsyncSession = Depends(get_sqlite_session),
):
    """Get resume from MongoDB."""
    from app.database import get_mongodb
    from bson import ObjectId
    from fastapi.responses import Response
    
    result = await session.execute(
        select(UserDetail).where(UserDetail.registration_numb == registration_numb)
    )
    user = result.scalar_one_or_none()
    if not user or not user.resume_id:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    try:
        db = get_mongodb()
    except RuntimeError:
        raise HTTPException(status_code=503, detail="MongoDB is not available.")
    
    col = db["resumes"]
    
    try:
        oid = ObjectId(user.resume_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid resume ID")
    
    doc = await col.find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    try:
        data = doc.get("data", "")
        if isinstance(data, str):
            data = base64.b64decode(data)
    except Exception:
        data = b""
    
    return Response(
        content=data,
        media_type=doc.get("content_type", "application/pdf"),
        headers={"Content-Disposition": f'inline; filename="{doc.get("filename", "resume")}"'}
    )
