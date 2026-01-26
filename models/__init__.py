from datetime import datetime, timezone
from uuid import uuid4
from sqlalchemy import Column, String, Boolean, DateTime, Integer, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship

Base = declarative_base()


class List(Base):
    __tablename__ = 'lists'
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid4)
    name = Column(String(50), nullable=False)
    done = Column(Boolean, default=False, nullable=False)
    categories = Column(JSONB, nullable=False, default=list)  # Array of dicts: [{enum: str, custom: str}]
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), 
                       onupdate=lambda: datetime.now(timezone.utc), nullable=False)
    
    # Relationship
    tasks = relationship("Task", back_populates="list", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<List(id={self.id}, name={self.name}, done={self.done})>"


class Task(Base):
    __tablename__ = 'tasks'
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid4)
    list_id = Column(UUID(as_uuid=True), ForeignKey('lists.id', ondelete='CASCADE'), nullable=False)
    desc = Column(Text, nullable=False)
    done = Column(Boolean, default=False, nullable=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    expire_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc),
                       onupdate=lambda: datetime.now(timezone.utc), nullable=False)
    
    # Relationship
    list = relationship("List", back_populates="tasks")
    
    def __repr__(self):
        return f"<Task(id={self.id}, list_id={self.list_id}, done={self.done})>"
