from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime

class CampaignTargetSchema(BaseModel):
    target_id: str
    unique_token: str
    status: str = "pending"

class CampaignBase(BaseModel):
    name: str
    module_type: str
    base_url: str = "https://rakhack-lab.local/awareness"

class CampaignCreate(CampaignBase):
    pass

class CampaignUpdate(BaseModel):
    name: Optional[str] = None
    status: Optional[str] = None
    authorization_document: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

class CampaignInDBBase(CampaignBase):
    id: str
    status: str
    authorization_document: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    created_by: str
    targets: List[CampaignTargetSchema]
    created_at: datetime

class CampaignResponse(CampaignInDBBase):
    pass
