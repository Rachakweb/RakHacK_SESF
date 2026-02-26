from datetime import datetime, timezone
from typing import Optional
from beanie import Document
from pydantic import Field

class TrackingEvent(Document):
    campaign_id: str
    target_id: str
    module_type: str
    event_type: str  # 'link_clicked' | 'qr_scanned' | 'file_opened' | 'data_submitted'
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    client_ip_masked: Optional[str] = None
    user_agent: Optional[str] = None
    device_type: Optional[str] = None
    browser: Optional[str] = None
    os: Optional[str] = None
    risk_impact: int = 0
    is_training_completed: bool = False

    class Settings:
        name = "tracking_events"
