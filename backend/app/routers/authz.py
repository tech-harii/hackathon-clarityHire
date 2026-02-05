from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3
import os

router = APIRouter(prefix="/authz", tags=["authz"])

DB_PATH = os.path.join(os.path.dirname(__file__), '../../clarity_hire.db')

class LoginRequest(BaseModel):
    user_id: str
    password: str

class LoginResponse(BaseModel):
    user_id: str
    first_name: str
    last_name: str
    role: str

def ensure_auth_table():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS authz (
            user_id TEXT PRIMARY KEY,
            password TEXT,
            first_name TEXT,
            last_name TEXT,
            role TEXT
        )
        """
    )
    conn.commit()
    conn.close()

@router.post("/login", response_model=LoginResponse)
async def login(payload: LoginRequest):
    ensure_auth_table()
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("SELECT user_id, password, first_name, last_name, role FROM authz WHERE user_id = ?", (payload.user_id,))
    row = cur.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if row[1] != payload.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return LoginResponse(user_id=row[0], first_name=row[2], last_name=row[3], role=row[4])
