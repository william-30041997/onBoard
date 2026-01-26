import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.pool import NullPool
from dotenv import load_dotenv

load_dotenv()

# Database configuration
DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql+psycopg2://todo_user:todo_password@localhost:5432/todo')

# Create engine with lazy connection
engine = create_engine(
    DATABASE_URL,
    echo=False,  # Set to True for SQL logging
    poolclass=NullPool if os.getenv('QUART_ENV') == 'testing' else None,
    pool_pre_ping=True,  # Verify connections before using
    connect_args={'timeout': 5} if 'sqlite' in DATABASE_URL else {}
)

# Session factory
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
    expire_on_commit=False,
)


def get_session() -> Session:
    """Dependency to get database session"""
    return SessionLocal()


async def init_db():
    """Initialize database tables"""
    try:
        from models import Base
        Base.metadata.create_all(bind=engine)
        print("✓ Database tables initialized")
    except Exception as e:
        print(f"⚠ Warning: Could not initialize database: {e}")
        print("  This is normal if PostgreSQL is not running.")
        print("  The app will work with database when it becomes available.")


async def close_db():
    """Close database connection"""
    try:
        engine.dispose()
    except Exception:
        pass
