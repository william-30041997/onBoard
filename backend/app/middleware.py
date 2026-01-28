"""Authentication middleware for Quart application"""

from functools import wraps
from datetime import datetime, timezone
from types import SimpleNamespace
from quart import request, jsonify
from sqlalchemy.orm import Session
from sqlalchemy import text
from config import SessionLocal
from app.exceptions import Unauthorized


def require_auth(func):
    """Decorator to require authentication for a route"""
    
    @wraps(func)
    async def wrapper(*args, **kwargs):
        session_token = request.cookies.get('session_token')
        
        if not session_token:
            raise Unauthorized("Session token not found in cookies")
        
        session = SessionLocal()
        try:
            db_session_row = session.execute(
                text(
                    "SELECT id, user_id, session_token, expires_at, created_at "
                    "FROM sessions WHERE session_token = :token LIMIT 1"
                ),
                {"token": session_token},
            ).mappings().first()
            
            if not db_session_row:
                raise Unauthorized("Invalid session token")
            
            if db_session_row["expires_at"] < datetime.now(timezone.utc):
                raise Unauthorized("Session expired")
            
            user_row = session.execute(
                text(
                    "SELECT id, email, name, created_at, updated_at "
                    "FROM users WHERE id = :user_id LIMIT 1"
                ),
                {"user_id": db_session_row["user_id"]},
            ).mappings().first()
            
            if not user_row:
                raise Unauthorized("User not found")
            
            request.current_user = SimpleNamespace(**user_row)
            
            return await func(*args, **kwargs)
        finally:
            session.close()
    
    return wrapper
