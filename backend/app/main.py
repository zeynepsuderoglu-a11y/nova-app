from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from .core.database import engine
from .models.base import Base
from .models import user, book, page, session  # noqa: F401 — ensure models registered
from .api.v1 import auth, books, nova, pages, subscription

@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

app = FastAPI(title="Nova API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(books.router, prefix="/api/v1/books", tags=["books"])
app.include_router(nova.router, prefix="/api/v1/nova", tags=["nova"])
app.include_router(pages.router, prefix="/api/v1/pages", tags=["pages"])
app.include_router(subscription.router, prefix="/api/v1/subscription", tags=["subscription"])

@app.get("/health")
async def health():
    return {"status": "ok"}
