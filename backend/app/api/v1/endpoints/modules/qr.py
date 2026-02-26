"""
QR Code Module Endpoint
Allows admins to generate stylized QR phishing images for targets in QR campaigns.
"""
from typing import Any
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from beanie import PydanticObjectId

from app.api.deps import get_current_user
from app.models.user import User
from app.models.campaign import Campaign
from app.services.qr_service import qr_service

router = APIRouter()


@router.get("/info")
async def list_qr_module_info(
    current_user: User = Depends(get_current_user),
):
    """
    Returns QR module capabilities and usage info.
    """
    return {
        "module": "qr_phishing",
        "description": "Generates styled QR code PNG images embedding a per-target tracking URL.",
        "endpoint": "GET /modules/qr/generate/{campaign_id}/{target_id}",
        "output": "PNG image file (downloadable)",
        "note": "Target must be added to a 'qr_phishing' campaign first via POST /campaigns/{id}/targets."
    }


@router.get("/generate/{campaign_id}/{target_id}")
async def generate_qr_payload(
    campaign_id: str,
    target_id: str,
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Generate a tracking QR code PNG for a specific target in a QR phishing campaign.
    """
    campaign = await Campaign.get(PydanticObjectId(campaign_id))
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    if campaign.module_type != "qr_phishing":
        raise HTTPException(
            status_code=400,
            detail=f"Campaign module_type is '{campaign.module_type}'. This endpoint requires 'qr_phishing'."
        )

    # Find the target's unique token in this campaign
    token = None
    for t in campaign.targets:
        if t.target_id == target_id:
            token = t.unique_token
            break

    if not token:
        raise HTTPException(
            status_code=404,
            detail="Target not found in this campaign. Add them via POST /campaigns/{id}/targets first."
        )

    stream, filename = qr_service.generate_qr(token=token, campaign_name=campaign.name)

    response = StreamingResponse(stream, media_type="image/png")
    response.headers["Content-Disposition"] = f"attachment; filename={filename}"
    return response
