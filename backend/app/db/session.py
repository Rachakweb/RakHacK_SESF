import motor.motor_asyncio
from beanie import init_beanie
from app.core.config import settings

from app.models.user import User
from app.models.target import Target
from app.models.campaign import Campaign
from app.models.tracking_event import TrackingEvent

async def init_db():
    try:
        client = motor.motor_asyncio.AsyncIOMotorClient(settings.MONGO_URI, serverSelectionTimeoutMS=2000)
        db = client[settings.MONGO_DB]
        
        await init_beanie(
            database=db,
            document_models=[
                User,
                Target,
                Campaign,
                TrackingEvent
            ]
        )
        print(f"Connected to MongoDB: {settings.MONGO_DB}")
    except Exception as e:
        print(f"WARNING: Failed to connect to MongoDB ({settings.MONGO_URI}). Exception: {e}")
