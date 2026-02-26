"""
Email Link Module Endpoint
Allows admins to generate tracked phishing email templates for email-link campaigns.
"""
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from beanie import PydanticObjectId

from app.api.deps import get_current_user
from app.models.user import User
from app.models.campaign import Campaign
from app.services.email_service import email_service

router = APIRouter()


@router.get("/link-info")
async def list_email_module_info(
    current_user: User = Depends(get_current_user),
):
    """
    Returns email module capabilities and usage info.
    """
    return {
        "module": "email_link",
        "description": "Generates tracked HTML phishing email templates embeddable in any email client or mass mailer.",
        "endpoints": {
            "generate_html": "GET /modules/email/generate/{campaign_id}/{target_id}?format=html",
            "generate_link": "GET /modules/email/generate/{campaign_id}/{target_id}?format=link",
        },
        "formats": ["html", "link"],
        "note": "Target must be added to campaign first via POST /campaigns/{id}/targets."
    }


@router.get("/generate/{campaign_id}/{target_id}")
async def generate_email_payload(
    campaign_id: str,
    target_id: str,
    format: str = Query(default="html", description="Output format: 'html' for full template, 'link' for plain tracking URL"),
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Generate a phishing email HTML template or plain tracking link for a specific target.
    The campaign must be of type 'email_link'.
    """
    campaign = await Campaign.get(PydanticObjectId(campaign_id))
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    if campaign.module_type != "email_link":
        raise HTTPException(
            status_code=400,
            detail=f"Campaign module_type is '{campaign.module_type}'. This endpoint requires 'email_link'."
        )

    # Find the target's unique token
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

    if format == "link":
        # Plain text file with link
        stream, filename = email_service.generate_plaintext_link(
            token=token,
            campaign_name=campaign.name
        )
        response = StreamingResponse(stream, media_type="text/plain")
        response.headers["Content-Disposition"] = f"attachment; filename={filename}"
        return response

    else:
        # Full HTML email template
        stream, filename = email_service.generate_email_template(
            token=token,
            campaign_name=campaign.name
        )
        response = StreamingResponse(stream, media_type="text/html")
        response.headers["Content-Disposition"] = f"attachment; filename={filename}"
        return response
