from typing import Any
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from beanie import PydanticObjectId

from app.api.deps import get_current_user
from app.models.user import User
from app.models.campaign import Campaign
from app.services.usb_service import usb_service

router = APIRouter()

@router.get("/payloads")
async def list_payload_types(
    current_user: User = Depends(get_current_user),
):
    """
    List available USB payload types for generation.
    """
    return {
        "payload_types": [
            {"type": "html", "description": "HTML decoy file - opens in browser and pings tracking endpoint"},
            {"type": "bat", "description": "Batch script - runs silently and pings tracking endpoint"},
        ],
        "usage": "GET /modules/usb/generate/{campaign_id}/{target_id}?payload_type=html|bat",
        "note": "Target must be added to the campaign first via POST /campaigns/{id}/targets."
    }

@router.get("/generate/{campaign_id}/{target_id}")
async def generate_usb_payload(
    campaign_id: str,
    target_id: str,
    payload_type: str = "html", # 'html' or 'bat'
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Generate a harmless decoy file associated with a unique target.
    This file, when opened by the target, will ping the centralized tracking engine.
    """
    campaign = await Campaign.get(PydanticObjectId(campaign_id))
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
        
    if campaign.module_type != "usb_drop":
        raise HTTPException(status_code=400, detail="Campaign is not configured for USB drops")

    # Ensure target is in campaign and extract their token
    token = None
    for t in campaign.targets:
        if t.target_id == target_id:
            token = t.unique_token
            break
            
    if not token:
        raise HTTPException(
            status_code=404, 
            detail="Target is not part of this campaign. Add them first to generate a token."
        )

    if payload_type == "html":
        stream, filename = usb_service.generate_html_decoy(token=token)
        media_type = "text/html"
    elif payload_type == "bat":
        stream, filename = usb_service.generate_batch_script_decoy(token=token)
        media_type = "application/x-bat"
    else:
        raise HTTPException(status_code=400, detail="Invalid payload_type")

    # Return as a downloadable file
    response = StreamingResponse(stream, media_type=media_type)
    response.headers["Content-Disposition"] = f"attachment; filename={filename}"
    return response
