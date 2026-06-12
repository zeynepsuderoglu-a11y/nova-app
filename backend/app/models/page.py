from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
from .base import Base

class Page(Base):
    __tablename__ = "pages"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    book_id = Column(UUID(as_uuid=True), ForeignKey("books.id", ondelete="CASCADE"), nullable=False)
    order_index = Column(Integer, nullable=False)
    raw_transcript = Column(Text, nullable=True)
    content = Column(Text, nullable=False)  # Claude-edited
    created_at = Column(DateTime(timezone=True), server_default=func.now())
