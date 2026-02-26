from datetime import datetime, timezone
from typing import Optional
from beanie import Document
from pydantic import Field

class User(Document):
    email: str
    hashed_password: str
    full_name: str
    role: str = "analyst"  # 'admin' | 'analyst'
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    last_login: Optional[datetime] = None

    class Settings:
        name = "users"
