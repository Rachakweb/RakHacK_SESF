from pydantic import BaseModel
from typing import List
from datetime import datetime

class DepartmentRank(BaseModel):
    department: str
    average_risk_score: float
    total_targets: int
    total_phished: int
    
class LeaderboardResponse(BaseModel):
    departments: List[DepartmentRank]
    last_updated: datetime
