from fastapi import APIRouter, Request, BackgroundTasks, HTTPException
from fastapi.responses import RedirectResponse
from app.services.tracking_service import process_tracking_event

router = APIRouter()

@router.get("/{module_type}/{token}")
async def handle_tracking(
    module_type: str, 
    token: str, 
    request: Request,
    background_tasks: BackgroundTasks
):
    """
    Public tracking endpoint. Designed for QR, SMS, and USB clicks/scans.
    No authentication required, as targets hit this.
    Redirects to the awareness training page instantly.
    """
    if module_type not in ["qr", "sms", "usb", "awareness"]:
        raise HTTPException(status_code=400, detail="Invalid module")
        
    # Standard header extraction
    raw_ip = request.headers.get("X-Forwarded-For", request.client.host if request.client else "Unknown IP")
    user_agent_string = request.headers.get("user-agent", "Unknown")

    # If it's a module interaction, process the adverse interaction
    if module_type in ["qr", "sms", "usb"]:
        background_tasks.add_task(
            process_tracking_event, 
            token=token, 
            module_type=module_type, 
            ip=raw_ip, 
            user_agent=user_agent_string
        )
        
        # Redirect Target to localized awareness training page
        awareness_url = f"https://rakhack-lab.local/training?src={module_type}&token={token}"
        return RedirectResponse(url=awareness_url, status_code=302)
        
    elif module_type == "awareness":
        # Handle the case where they click "I understand" on the awareness page.
        # Background task logic for positive score handling goes here.
        
        # For our redirect, perhaps send them to corporate policy page
        return RedirectResponse(url="https://rakhack-lab.local/policy-acknowledged", status_code=302)
