from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
from .base import Base

class Book(Base):
    __tablename__ = "books"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    writing_type = Column(String, nullable=False)  # biography, novel, story, journal
    page_count = Column(Integer, default=0)
    last_session_summary = Column(Text, nullable=True)
    last_cliffhanger = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
