from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from ...core.database import get_db
from ...core.config import settings
from ...models.book import Book
from ...models.page import Page
from ...models.session import Session
from ...models.user import User
from ...services.nova_service import nova_chat, generate_daily_task, generate_cliffhanger
from .deps import get_current_user

router = APIRouter()

class ChatRequest(BaseModel):
    book_id: str
    message: str
    audio_base64: str | None = None

@router.post("/chat")
async def chat(
    body: ChatRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Kitabı doğrula
    result = await db.execute(select(Book).where(Book.id == body.book_id, Book.user_id == user.id))
    book = result.scalar_one_or_none()
    if not book:
        raise HTTPException(404, "Kitap bulunamadı.")

    # Paywall kontrolü
    if not user.is_pro and user.total_pages >= settings.FREE_PAGE_LIMIT:
        raise HTTPException(402, "Ücretsiz sayfa limitine ulaştın. Pro'ya geç.")

    # Konuşma geçmişini yükle
    history_result = await db.execute(
        select(Session).where(Session.book_id == body.book_id).order_by(Session.created_at.asc()).limit(40)
    )
    history = [
        {"role": s.role, "content": s.content}
        for s in history_result.scalars().all()
    ]

    # Nova'ya gönder
    result_data = await nova_chat(
        book_id=body.book_id,
        writing_type=book.writing_type,
        conversation_history=history,
        user_message=body.message,
    )

    # Mesajları kaydet
    user_session = Session(book_id=body.book_id, role="user", content=body.message)
    nova_session = Session(book_id=body.book_id, role="assistant", content=result_data["reply"])
    db.add(user_session)
    db.add(nova_session)

    # Sayfa eklendi mi?
    page_added = False
    if result_data["page_added"] and result_data["page_content"]:
        page_count = book.page_count + 1
        page = Page(
            book_id=body.book_id,
            order_index=page_count,
            raw_transcript=body.message,
            content=result_data["page_content"],
        )
        db.add(page)
        book.page_count = page_count
        user.total_pages = (user.total_pages or 0) + 1

        # Cliffhanger güncelle
        cliffhanger = await generate_cliffhanger(book.writing_type, result_data["page_content"])
        book.last_cliffhanger = cliffhanger
        nova_session.page_generated = True
        page_added = True

    await db.commit()
    return {
        "reply": result_data["reply"],
        "page_added": page_added,
        "page_preview": result_data.get("page_content"),
    }

@router.get("/history/{book_id}")
async def get_history(
    book_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Session).where(Session.book_id == book_id).order_by(Session.created_at.asc()).limit(60)
    )
    return [{"role": s.role, "content": s.content, "id": str(s.id)} for s in result.scalars().all()]

@router.get("/daily-task/{book_id}")
async def daily_task(
    book_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Book).where(Book.id == book_id, Book.user_id == user.id))
    book = result.scalar_one_or_none()
    if not book:
        raise HTTPException(404, "Kitap bulunamadı.")
    task = await generate_daily_task(book.writing_type, book.last_session_summary)
    return {"task": task}
