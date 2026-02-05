"""MongoDB connection with Motor (async)."""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.config import settings

_client: AsyncIOMotorClient | None = None
_db: AsyncIOMotorDatabase | None = None


async def init_mongodb() -> None:
    """Initialize MongoDB client and database."""
    global _client, _db
    try:
        _client = AsyncIOMotorClient(settings.mongodb_url, serverSelectionTimeoutMS=5000)
        await asyncio.sleep(0.1)
        _db = _client[settings.mongodb_db_name]
        await _client.admin.command('ping')
    except Exception:
        _client = None
        _db = None


def get_mongodb() -> AsyncIOMotorDatabase:
    """Get MongoDB database instance (call after init_mongodb)."""
    if _db is None:
        raise RuntimeError("MongoDB is not available. Please start MongoDB.")
    return _db
