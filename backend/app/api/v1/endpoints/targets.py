from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from beanie import PydanticObjectId

from app.api.deps import get_current_user
from app.models.user import User
from app.models.target import Target
from app.schemas.target import TargetCreate, TargetResponse, TargetUpdate

router = APIRouter()

@router.post("/", response_model=TargetResponse)
async def create_target(
    *,
    target_in: TargetCreate,
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Create new simulation target.
    """
    existing_target = await Target.find_one(Target.email == target_in.email)
    if existing_target:
        raise HTTPException(status_code=400, detail="Target already exists")
        
    target = Target(
        email=target_in.email,
        phone_number=target_in.phone_number,
        full_name=target_in.full_name,
        department=target_in.department,
        risk_score=100
    )
    await target.insert()
    
    return TargetResponse(
        id=str(target.id),
        email=target.email,
        phone_number=target.phone_number,
        full_name=target.full_name,
        department=target.department,
        risk_score=target.risk_score,
        campaigns_participated=target.campaigns_participated,
        created_at=target.created_at
    )

@router.get("/", response_model=List[TargetResponse])
async def read_targets(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Retrieve targets.
    """
    targets = await Target.find_all().skip(skip).limit(limit).to_list()
    return [
        TargetResponse(
            id=str(t.id),
            email=t.email,
            phone_number=t.phone_number,
            full_name=t.full_name,
            department=t.department,
            risk_score=t.risk_score,
            campaigns_participated=t.campaigns_participated,
            created_at=t.created_at
        ) for t in targets
    ]

@router.get("/{target_id}", response_model=TargetResponse)
async def read_target(
    target_id: str,
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Get a specific target.
    """
    target = await Target.get(PydanticObjectId(target_id))
    if not target:
        raise HTTPException(status_code=404, detail="Target not found")
        
    return TargetResponse(
        id=str(target.id),
        email=target.email,
        phone_number=target.phone_number,
        full_name=target.full_name,
        department=target.department,
        risk_score=target.risk_score,
        campaigns_participated=target.campaigns_participated,
        created_at=target.created_at
    )
