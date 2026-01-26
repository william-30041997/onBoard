from enum import Enum
from typing import Optional, List as ListType, Union
from datetime import datetime, timezone
from uuid import UUID
from pydantic import BaseModel, Field, field_validator, field_serializer


class CategoryEnum(str, Enum):
    PROFESSIONAL = "Profissional"
    PERSONAL_LIFE = "Vida Pessoal"
    DEVELOPMENT_LEISURE = "Desenvolvimento e lazer"


class Category(BaseModel):
    enum: Optional[CategoryEnum] = None
    custom: Optional[str] = Field(None, max_length=20)
    
    @field_validator('custom')
    @classmethod
    def validate_custom(cls, v):
        if v is not None and len(v.strip()) == 0:
            raise ValueError('Custom category cannot be empty string')
        return v


class ListCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)
    categories: ListType[Union[str, Category]] = Field(default_factory=list)
    
    @field_validator('categories', mode='before')
    @classmethod
    def normalize_categories(cls, v):
        """Converte string para Category objetos"""
        if not isinstance(v, list):
            return v
        
        normalized = []
        for item in v:
            if isinstance(item, str):
                # Try to match enum first
                try:
                    normalized.append({"enum": CategoryEnum(item)})
                except ValueError:
                    # If not in enum, treat as custom
                    normalized.append({"custom": item})
            else:
                normalized.append(item)
        return normalized


class ListUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=50)
    categories: Optional[ListType[Union[str, Category]]] = None
    done: Optional[bool] = None
    
    @field_validator('categories', mode='before')
    @classmethod
    def normalize_categories(cls, v):
        """Convert strings to Category objects"""
        if v is None or not isinstance(v, list):
            return v
        
        normalized = []
        for item in v:
            if isinstance(item, str):
                # Try to match enum first
                try:
                    normalized.append({"enum": CategoryEnum(item)})
                except ValueError:
                    # If not in enum, treat as custom
                    normalized.append({"custom": item})
            else:
                normalized.append(item)
        return normalized


class ListResponse(BaseModel):
    id: str
    name: str
    done: bool
    categories: ListType[dict]
    created_at: datetime
    updated_at: datetime
    
    @field_validator('id', mode='before')
    @classmethod
    def convert_uuid(cls, v):
        if isinstance(v, UUID):
            return str(v)
        return v
    
    @field_serializer('created_at', 'updated_at')
    def serialize_datetime(self, value: datetime) -> str:
        """Serializa datetime em ISO 8601 UTC sem microsegundos"""
        if value is None:
            return None
        # Se não tem timezone, assume UTC
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        # Remove microsegundos e converte para ISO 8601 com Z (UTC)
        value = value.replace(microsecond=0)
        return value.isoformat().replace('+00:00', 'Z')
    
    class Config:
        from_attributes = True


class ListResponseWithTasks(ListResponse):
    tasks: ListType['TaskResponse'] = []


class TaskCreate(BaseModel):
    desc: str = Field(..., min_length=1)
    expire_at: Optional[datetime] = Field(None, alias='expireAt')
    
    class Config:
        populate_by_name = True  # Aceita ambos 'expire_at' e 'expireAt'


class TaskUpdate(BaseModel):
    desc: Optional[str] = Field(None, min_length=1)
    done: Optional[bool] = None
    expire_at: Optional[datetime] = Field(None, alias='expireAt')
    
    class Config:
        populate_by_name = True  # Aceita ambos 'expire_at' e 'expireAt'


class TaskResponse(BaseModel):
    id: str
    list_id: str
    desc: str
    done: bool
    completed_at: Optional[datetime] = None
    expire_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    
    @field_validator('id', 'list_id', mode='before')
    @classmethod
    def convert_uuid(cls, v):
        if isinstance(v, UUID):
            return str(v)
        return v
    
    @field_serializer('created_at', 'updated_at', 'completed_at', 'expire_at')
    def serialize_datetime(self, value: datetime) -> Optional[str]:
        """Serializa datetime em ISO 8601 UTC sem microsegundos"""
        if value is None:
            return None
        # Se não tem timezone, assume UTC
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        # Remove microsegundos e converte para ISO 8601 com Z (UTC)
        value = value.replace(microsecond=0)
        return value.isoformat().replace('+00:00', 'Z')
    
    class Config:
        from_attributes = True


# Authentication Schemas
class UserCreate(BaseModel):
    email: str = Field(..., min_length=1, max_length=255)
    password: str = Field(..., min_length=6)


class UserLogin(BaseModel):
    email: str = Field(..., min_length=1, max_length=255)
    password: str = Field(..., min_length=1)


class UserResponse(BaseModel):
    id: str
    email: str
    created_at: datetime
    updated_at: datetime
    
    @field_validator('id', mode='before')
    @classmethod
    def convert_uuid(cls, v):
        if isinstance(v, UUID):
            return str(v)
        return v
    
    @field_serializer('created_at', 'updated_at')
    def serialize_datetime(self, value: datetime) -> str:
        """Serializa datetime em ISO 8601 UTC sem microsegundos"""
        if value is None:
            return None
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        value = value.replace(microsecond=0)
        return value.isoformat().replace('+00:00', 'Z')
    
    class Config:
        from_attributes = True


class SessionResponse(BaseModel):
    id: str
    user_id: str
    expires_at: datetime
    created_at: datetime
    
    @field_validator('id', 'user_id', mode='before')
    @classmethod
    def convert_uuid(cls, v):
        if isinstance(v, UUID):
            return str(v)
        return v
    
    @field_serializer('created_at', 'expires_at')
    def serialize_datetime(self, value: datetime) -> str:
        """Serializa datetime em ISO 8601 UTC sem microsegundos"""
        if value is None:
            return None
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        value = value.replace(microsecond=0)
        return value.isoformat().replace('+00:00', 'Z')
    
    class Config:
        from_attributes = True


# Update forward references
ListResponseWithTasks.model_rebuild()
