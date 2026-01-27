import os
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.pool import NullPool
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv('DATABASE_URL')

engine = create_engine(
    DATABASE_URL,
    echo=False, 
    poolclass=NullPool if os.getenv('QUART_ENV') == 'testing' else None,
    pool_pre_ping=True,
    connect_args={'timeout': 5} if 'sqlite' in DATABASE_URL else {}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
    expire_on_commit=False,
)


def get_session() -> Session:
    """Dependência para obter a sessão do banco de dados"""
    return SessionLocal()


async def init_db():
    """Verificar conectividade com o banco. Schema é gerenciado pelo Liquibase (migrations)."""
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        print("Conexão com o banco de dados OK")
    except Exception as e:
        print(f"Não foi possível conectar ao banco de dados: {e}")


async def close_db():
    """Close database connection"""
    try:
        engine.dispose()
    except Exception:
        pass
