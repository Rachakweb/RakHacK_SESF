from typing import Any, List, Dict
from fastapi import APIRouter, Depends
from datetime import datetime, timezone
from collections import defaultdict

from app.api.deps import get_current_user
from app.models.user import User
from app.models.target import Target
from app.schemas.leaderboard import LeaderboardResponse, DepartmentRank

router = APIRouter()

@router.get("/departments", response_model=LeaderboardResponse)
async def get_department_leaderboard(
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Get gamified leaderboard ranking all departments by average risk score.
    Higher score is better (max 100).
    """
    all_targets = await Target.find_all().to_list()

    # Python-side aggregation (Beanie-version-safe)
    dept_data: Dict[str, Dict] = defaultdict(lambda: {"scores": [], "phished": 0})
    for t in all_targets:
        dept_data[t.department]["scores"].append(t.risk_score)
        if t.risk_score < 100:
            dept_data[t.department]["phished"] += 1

    departments = []
    for dept, data in dept_data.items():
        scores = data["scores"]
        departments.append(
            DepartmentRank(
                department=dept,
                average_risk_score=round(sum(scores) / len(scores), 2),
                total_targets=len(scores),
                total_phished=data["phished"]
            )
        )

    # Sort by highest average risk score first
    departments.sort(key=lambda d: d.average_risk_score, reverse=True)

    return LeaderboardResponse(
        departments=departments,
        last_updated=datetime.now(timezone.utc)
    )
