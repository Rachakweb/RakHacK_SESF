from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class UserBase(BaseModel):
    email: str
    full_name: str
    is_active: bool = True
    role: str = "analyst"

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    email: Optional[str] = None
    full_name: Optional[str] = None
    password: Optional[str] = None
    is_active: Optional[bool] = None
    role: Optional[str] = None

class UserInDBBase(UserBase):
    id: str

class UserResponse(UserInDBBase):
    created_at: datetime
    last_login: Optional[datetime] = None
