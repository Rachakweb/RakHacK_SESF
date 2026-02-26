import asyncio
from app.db.session import init_db
from app.models.user import User
from app.core import security
from beanie import init_beanie

async def seed_admin():
    print("Initializing Database connection...")
    await init_db()
    
    print("Checking for existing admin user...")
    existing = await User.find_one(User.email == "admin_test@rakhack.local")
    if existing:
        print("Admin user already exists!")
        return
        
    print("Creating admin user...")
    admin_user = User(
        email="admin_test@rakhack.local",
        hashed_password=security.get_password_hash("SuperSecretPassword123!"),
        full_name="Admin Tester",
        role="admin",
        is_active=True
    )
    await admin_user.insert()
    print("Admin user created successfully!")

if __name__ == "__main__":
    asyncio.run(seed_admin())
