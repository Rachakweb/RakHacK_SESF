from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class TargetBase(BaseModel):
    email: str
    phone_number: Optional[str] = None
    full_name: str
    department: str

class TargetCreate(TargetBase):
    pass

class TargetUpdate(BaseModel):
    email: Optional[str] = None
    phone_number: Optional[str] = None
    full_name: Optional[str] = None
    department: Optional[str] = None
    risk_score: Optional[int] = None

class TargetInDBBase(TargetBase):
    id: str
    risk_score: int
    campaigns_participated: List[str]
    created_at: datetime

class TargetResponse(TargetInDBBase):
    pass
