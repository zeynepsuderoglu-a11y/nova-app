from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from ...core.database import get_db
from ...models.page import Page
from ...models.book import Book
from .deps import get_current_user

router = APIRouter()

@router.get("/{book_id}")
async def list_pages(
    book_id: str,
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    book_result = await db.execute(select(Book).where(Book.id == book_id, Book.user_id == user.id))
    if not book_result.scalar_one_or_none():
        raise HTTPException(404, "Kitap bulunamadı.")
    result = await db.execute(
        select(Page).where(Page.book_id == book_id).order_by(Page.order_index.asc())
    )
    return [
        {"id": str(p.id), "orderIndex": p.order_index, "content": p.content}
        for p in result.scalars().all()
    ]
