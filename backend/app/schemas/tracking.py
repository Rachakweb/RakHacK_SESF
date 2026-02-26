from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class TrackingEventBase(BaseModel):
    campaign_id: str
    target_id: str
    module_type: str
    event_type: str

class TrackingEventCreate(TrackingEventBase):
    client_ip_masked: Optional[str] = None
    user_agent: Optional[str] = None
    device_type: Optional[str] = None
    browser: Optional[str] = None
    os: Optional[str] = None
    risk_impact: int = 0

class TrackingEventInDBBase(TrackingEventCreate):
    id: str
    timestamp: datetime
    is_training_completed: bool

class TrackingEventResponse(TrackingEventInDBBase):
    pass
