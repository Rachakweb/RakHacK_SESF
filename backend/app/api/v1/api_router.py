from fastapi import APIRouter
from app.api.v1.endpoints import auth, users, targets, campaigns, tracking, leaderboard
from app.api.v1.endpoints.modules import usb, qr, email

api_router = APIRouter()

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "service": "RakHacK SESF Analytics"}

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(targets.router, prefix="/targets", tags=["targets"])
api_router.include_router(campaigns.router, prefix="/campaigns", tags=["campaigns"])
api_router.include_router(tracking.router, prefix="/track", tags=["tracking"])
api_router.include_router(leaderboard.router, prefix="/leaderboard", tags=["leaderboard"])

# Module Generators (Admin)
api_router.include_router(usb.router, prefix="/modules/usb", tags=["modules_usb"])
api_router.include_router(qr.router, prefix="/modules/qr", tags=["modules_qr"])
api_router.include_router(email.router, prefix="/modules/email", tags=["modules_email"])
