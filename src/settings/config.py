from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Backend Onboarding Manager"
    app_env: str = "development"
    debug: bool = True
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/onboarding_db"
    cors_allow_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    seed_admin_username: str = "admin"
    seed_admin_password: str = "admin123"
    seed_admin_email: str = "admin@onboarding.local"

    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_user: str = "your_email@gmail.com"
    smtp_password: str = "your_password"
    smtp_from_name: str = "Onboarding Manager"

    public_app_url: str = "http://localhost:3000"
    auth_emails_enabled: bool = True

    self_register_enabled: bool = True
    self_register_role_name: str = "RRHH"
    email_verification_hours: int = 24

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
