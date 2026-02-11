from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "HR Platform"
    debug: bool = False
    secret_key: str = "change-in-production-secret-key"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24  # 24 hours

    database_url: str = "sqlite+aiosqlite:///./hr_platform.db"

    class Config:
        env_file = ".env"


settings = Settings()
