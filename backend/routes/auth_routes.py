"""Authentication routes for user registration, login, and logout"""

import re
from quart import Blueprint, request, jsonify, make_response
from sqlalchemy.orm import Session
from sqlalchemy import text
from uuid import uuid4
from datetime import datetime, timezone, timedelta
import os
import bcrypt
from schemas import UserCreate, UserLogin, UserResponse, SessionResponse
from config import SessionLocal
from app.exceptions import (
    ValidationException, BadRequest, DuplicateResource, Unauthorized, APIException
)
from app.middleware import require_auth
from pydantic import ValidationError

bp = Blueprint('auth', __name__, url_prefix='/auth')


def hash_password(password: str) -> str:
    """Hash a password using bcrypt"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def verify_password(password: str, password_hash: str) -> bool:
    """Verify a password against a hash"""
    return bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8'))


def create_session_token() -> str:
    """Generate a unique session token"""
    return str(uuid4())


def get_session_expiry_days() -> int:
    """Get session expiry days from environment or default to 7"""
    return int(os.getenv('SESSION_EXPIRY_DAYS', '7'))

def validate_email_format(email: str) -> bool:
    """Validate email format"""
    return re.match(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$', email) is not None


@bp.route('/register', methods=['POST'])
async def register():
    """Register a new user"""
    try:
        data = await request.get_json()
        user_data = UserCreate(**data)
        
        session = SessionLocal()
        try:
            if not validate_email_format(user_data.email):
                raise ValueError('Formato de email inválido')

            existing_user_row = session.execute(
                text(
                    "SELECT id, email, password_hash, name, created_at, updated_at "
                    "FROM users WHERE LOWER(email) = LOWER(:email) LIMIT 1"
                ),
                {"email": user_data.email},
            ).mappings().first()

            if existing_user_row:
                raise DuplicateResource('User', 'email')

            password_hash = hash_password(user_data.password)

            user_id = uuid4()
            now = datetime.now(timezone.utc)
            new_user_row = session.execute(
                text(
                    "INSERT INTO users (id, email, password_hash, name, created_at, updated_at) "
                    "VALUES (:id, :email, :password_hash, :name, :created_at, :updated_at) "
                    "RETURNING id, email, password_hash, name, created_at, updated_at"
                ),
                {
                    "id": user_id,
                    "email": user_data.email.lower(),
                    "password_hash": password_hash,
                    "name": user_data.name,
                    "created_at": now,
                    "updated_at": now,
                },
            ).mappings().first()

            session.commit()

            return jsonify(UserResponse.model_validate(new_user_row).model_dump()), 201
        finally:
            session.close()
    except ValidationError as e:
        raise ValidationException(e)
    except DuplicateResource:
        raise
    except Exception as e:
        raise APIException(str(e), status_code=500)


@bp.route('/login', methods=['POST'])
async def login():
    """Login user and create session"""
    try:
        data = await request.get_json()
        login_data = UserLogin(**data)
        
        session = SessionLocal()
        try:
            user_row = session.execute(
                text(
                    "SELECT id, email, password_hash, name, created_at, updated_at "
                    "FROM users WHERE LOWER(email) = LOWER(:email) LIMIT 1"
                ),
                {"email": login_data.email},
            ).mappings().first()
            
            if not user_row:
                raise Unauthorized("Invalid email or password")
            
            if not verify_password(login_data.password, user_row["password_hash"]):
                raise Unauthorized("Invalid email or password")
            
            session_token = create_session_token()
            expiry_days = get_session_expiry_days()
            expires_at = datetime.now(timezone.utc) + timedelta(days=expiry_days)
            
            new_session_row = session.execute(
                text(
                    "INSERT INTO sessions (id, user_id, session_token, expires_at, created_at) "
                    "VALUES (:id, :user_id, :session_token, :expires_at, :created_at) "
                    "RETURNING id, user_id, session_token, expires_at, created_at"
                ),
                {
                    "id": uuid4(),
                    "user_id": user_row["id"],
                    "session_token": session_token,
                    "expires_at": expires_at,
                    "created_at": datetime.now(timezone.utc),
                },
            ).mappings().first()

            session.commit()
            
            response_data = {
                'user': UserResponse.model_validate(user_row).model_dump(),
                'session': SessionResponse.model_validate(new_session_row).model_dump()
            }
            
            response = await make_response(jsonify(response_data), 200)
            
            is_secure = os.getenv('QUART_ENV') != 'development'
            response.set_cookie(
                'session_token',
                session_token,
                max_age=expiry_days * 24 * 60 * 60,  # seconds
                httponly=True,
                secure=is_secure,
                samesite='Lax'
            )
            
            return response
        finally:
            session.close()
    except ValidationError as e:
        raise ValidationException(e)
    except Unauthorized:
        raise
    except Exception as e:
        raise APIException(str(e), status_code=500)


@bp.route('/logout', methods=['POST'])
async def logout():
    """Logout user by invalidating session"""
    try:
        session_token = request.cookies.get('session_token')
        
        if not session_token:
            raise Unauthorized("Session token not found")
        
        session = SessionLocal()
        try:
            session.execute(
                text("DELETE FROM sessions WHERE session_token = :token"),
                {"token": session_token},
            )
            session.commit()
            
            response = await make_response(jsonify({'message': 'Logged out successfully'}), 200)
            response.set_cookie('session_token', '', max_age=0, httponly=True, secure=True, samesite='Lax')
            
            return response
        finally:
            session.close()
    except Unauthorized:
        raise
    except Exception as e:
        raise APIException(str(e), status_code=500)


@bp.route('/me', methods=['GET'])
@require_auth
async def get_current_user():
    """Get current authenticated user"""
    return jsonify(UserResponse.model_validate(request.current_user).model_dump()), 200
