from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str
    REDIS_URL: str = "redis://localhost:6379"
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 30
    ANTHROPIC_API_KEY: str
    GEMINI_API_KEY: str = ""
    FRONTEND_URL: str = "http://localhost:3000"
    FREE_PAGE_LIMIT: int = 5

    class Config:
        env_file = ".env"

settings = Settings()
