from fastapi import APIRouter
from app.api.v1.endpoints.modules import usb, qr, email

router = APIRouter()

router.include_router(usb.router, prefix="/usb", tags=["modules_usb"])
router.include_router(qr.router, prefix="/qr", tags=["modules_qr"])
router.include_router(email.router, prefix="/email", tags=["modules_email"])
