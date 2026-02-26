from datetime import datetime, timezone
from typing import List, Optional
from beanie import Document
from pydantic import Field

class Target(Document):
    email: str
    phone_number: Optional[str] = None
    full_name: str
    department: str
    risk_score: int = 100
    campaigns_participated: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    class Settings:
        name = "targets"
