from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from ...core.database import get_db
from ...core.config import settings
from .deps import get_current_user

router = APIRouter()

class ActivateRequest(BaseModel):
    receipt_data: str

@router.get("/status")
async def status(user=Depends(get_current_user)):
    return {"is_pro": user.is_pro, "page_count": user.total_pages}

@router.post("/activate")
async def activate(
    body: ActivateRequest,
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # RevenueCat webhook veya receipt doğrulama buraya gelecek
    user.is_pro = True
    await db.commit()
    return {"is_pro": True}
