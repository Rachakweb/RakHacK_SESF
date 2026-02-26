import hashlib
import string
import random
from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from beanie import PydanticObjectId

from app.api.deps import get_current_user
from app.models.user import User
from app.models.campaign import Campaign
from app.models.target import Target
from app.schemas.campaign import CampaignCreate, CampaignResponse, CampaignUpdate, CampaignTargetSchema

router = APIRouter()

def generate_unique_token(campaign_id: str, target_id: str) -> str:
    salt = "".join(random.choices(string.ascii_letters + string.digits, k=4))
    raw_str = f"{campaign_id}{target_id}{salt}"
    # Generate an 8 char token using sha256
    hash_obj = hashlib.sha256(raw_str.encode())
    return hash_obj.hexdigest()[:8]

@router.post("/", response_model=CampaignResponse)
async def create_campaign(
    *,
    campaign_in: CampaignCreate,
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Create new Campaign (Draft state).
    """
    campaign = Campaign(
        name=campaign_in.name,
        module_type=campaign_in.module_type,
        base_url=campaign_in.base_url,
        created_by=str(current_user.id),
        targets=[]
    )
    await campaign.insert()
    
    return CampaignResponse(
        id=str(campaign.id),
        name=campaign.name,
        module_type=campaign.module_type,
        status=campaign.status,
        base_url=campaign.base_url,
        created_by=campaign.created_by,
        targets=[],
        created_at=campaign.created_at
    )

@router.get("/", response_model=List[CampaignResponse])
async def read_campaigns(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Retrieve campaigns.
    """
    campaigns = await Campaign.find_all().skip(skip).limit(limit).to_list()
    return [
        CampaignResponse(
            id=str(c.id),
            name=c.name,
            module_type=c.module_type,
            status=c.status,
            base_url=c.base_url,
            created_by=c.created_by,
            authorization_document=c.authorization_document,
            start_date=c.start_date,
            end_date=c.end_date,
            targets=[CampaignTargetSchema(**t.model_dump()) for t in c.targets],
            created_at=c.created_at
        ) for c in campaigns
    ]

@router.post("/{campaign_id}/targets")
async def add_target_to_campaign(
    campaign_id: str,
    target_id: str,
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Adds a selected target to the campaign and generates a tracking token.
    """
    campaign = await Campaign.get(PydanticObjectId(campaign_id))
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
        
    target = await Target.get(PydanticObjectId(target_id))
    if not target:
        raise HTTPException(status_code=404, detail="Target not found")
        
    # Check if target already exists in campaign
    for t in campaign.targets:
        if t.target_id == target_id:
            raise HTTPException(status_code=400, detail="Target already in campaign")
            
    token = generate_unique_token(campaign_id, target_id)
    
    # Append the target to the campaign
    campaign_target = CampaignTargetSchema(
        target_id=target_id,
        unique_token=token,
        status="pending"
    )
    
    # Needs dict to satisfy Beanie BaseModels list internal update
    campaign.targets.append(campaign_target)
    await campaign.save()
    
    # Also update the target's participated lists
    target.campaigns_participated.append(campaign_id)
    await target.save()
    
    return {"message": "Target added", "unique_token": token}


@router.patch("/{campaign_id}", response_model=CampaignResponse)
async def update_campaign(
    campaign_id: str,
    campaign_in: CampaignUpdate,
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Update a campaign's status, name, dates, or authorization document.
    Allows transitioning between: draft → active → completed → archived.
    """
    campaign = await Campaign.get(PydanticObjectId(campaign_id))
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    update_data = campaign_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(campaign, field, value)
    await campaign.save()

    return CampaignResponse(
        id=str(campaign.id),
        name=campaign.name,
        module_type=campaign.module_type,
        status=campaign.status,
        base_url=campaign.base_url,
        created_by=campaign.created_by,
        authorization_document=campaign.authorization_document,
        start_date=campaign.start_date,
        end_date=campaign.end_date,
        targets=[CampaignTargetSchema(**t.model_dump()) for t in campaign.targets],
        created_at=campaign.created_at,
    )


@router.delete("/{campaign_id}/targets/{target_id}")
async def remove_target_from_campaign(
    campaign_id: str,
    target_id: str,
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Remove a target from a campaign.
    """
    campaign = await Campaign.get(PydanticObjectId(campaign_id))
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    before = len(campaign.targets)
    campaign.targets = [t for t in campaign.targets if t.target_id != target_id]
    if len(campaign.targets) == before:
        raise HTTPException(status_code=404, detail="Target not in campaign")
    await campaign.save()

    # Clean up target's campaign list
    target = await Target.get(PydanticObjectId(target_id))
    if target and campaign_id in target.campaigns_participated:
        target.campaigns_participated.remove(campaign_id)
        await target.save()

    return {"message": "Target removed from campaign"}
