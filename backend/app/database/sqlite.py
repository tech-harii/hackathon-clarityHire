"""SQLite database setup with SQLAlchemy async."""
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from app.config import settings


class Base(DeclarativeBase):
    """SQLAlchemy declarative base."""

    pass


engine = create_async_engine(
    settings.sqlite_url,
    echo=False,
)

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


async def get_sqlite_session() -> AsyncSession:
    """Dependency that yields an async SQLite session."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_sqlite() -> None:
    """Create tables in SQLite."""
    async with engine.begin() as conn:
        from app.models.sqlite_models import Base as AppBase
        await conn.run_sync(AppBase.metadata.create_all)
