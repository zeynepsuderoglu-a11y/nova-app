from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from ...core.database import get_db
from ...models.book import Book
from .deps import get_current_user

router = APIRouter()

class CreateBookRequest(BaseModel):
    title: str
    writing_type: str

def book_to_dict(b: Book) -> dict:
    return {
        "id": str(b.id),
        "title": b.title,
        "writingType": b.writing_type,
        "pageCount": b.page_count,
        "lastSessionSummary": b.last_session_summary,
        "lastCliffhanger": b.last_cliffhanger,
        "createdAt": b.created_at.isoformat() if b.created_at else None,
    }

@router.get("")
async def list_books(user=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Book).where(Book.user_id == user.id).order_by(Book.created_at.desc())
    )
    return [book_to_dict(b) for b in result.scalars().all()]

@router.post("")
async def create_book(
    body: CreateBookRequest,
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    book = Book(user_id=user.id, title=body.title, writing_type=body.writing_type)
    db.add(book)
    await db.commit()
    await db.refresh(book)
    return book_to_dict(book)

@router.get("/{book_id}")
async def get_book(book_id: str, user=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Book).where(Book.id == book_id, Book.user_id == user.id))
    book = result.scalar_one_or_none()
    if not book:
        raise HTTPException(404, "Kitap bulunamadı.")
    return book_to_dict(book)
