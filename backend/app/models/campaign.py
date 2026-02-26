from datetime import datetime, timezone
from typing import List, Optional
from beanie import Document
from pydantic import BaseModel, Field

class CampaignTarget(BaseModel):
    target_id: str
    unique_token: str
    status: str = "pending"  # 'pending' | 'sent' | 'clicked' | 'reported'

class Campaign(Document):
    name: str
    module_type: str  # 'qr_phishing' | 'sms_phishing' | 'usb_drop'
    status: str = "draft"  # 'draft' | 'scheduled' | 'active' | 'completed' | 'archived'
    authorization_document: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    created_by: str
    targets: List[CampaignTarget] = []
    base_url: str = "https://rakhack-lab.local/awareness"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    class Settings:
        name = "campaigns"
