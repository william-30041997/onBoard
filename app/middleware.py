"""Authentication middleware for Quart application"""

from functools import wraps
from datetime import datetime, timezone
from quart import request, jsonify
from sqlalchemy.orm import Session
from config import SessionLocal
from models import Session as SessionModel, User
from app.exceptions import Unauthorized


def require_auth(func):
    """Decorator to require authentication for a route"""
    
    @wraps(func)
    async def wrapper(*args, **kwargs):
        # Get session token from cookie
        session_token = request.cookies.get('session_token')
        
        if not session_token:
            raise Unauthorized("Session token not found in cookies")
        
        # Validate session in database
        session = SessionLocal()
        try:
            db_session = session.query(SessionModel).filter(
                SessionModel.session_token == session_token
            ).first()
            
            if not db_session:
                raise Unauthorized("Invalid session token")
            
            # Check if session is expired
            if db_session.expires_at < datetime.now(timezone.utc):
                raise Unauthorized("Session expired")
            
            # Load user
            user = session.query(User).filter(User.id == db_session.user_id).first()
            
            if not user:
                raise Unauthorized("User not found")
            
            # Attach current_user to request context
            request.current_user = user
            
            # Call the original function
            return await func(*args, **kwargs)
        finally:
            session.close()
    
    return wrapper
