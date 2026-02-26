import requests
import json

BASE_URL = "http://localhost:8000/api/v1"

def test_flow():
    print("--- Starting Backend API Flow Test ---")
    
    # 1. Login Seeded Admin User
    print("\n1. Logging in to get JWT token as seeded admin...")
    login_data = {
        "username": "admin_test@rakhack.local",
        "password": "SuperSecretPassword123!"
    }
    r = requests.post(f"{BASE_URL}/auth/login", data=login_data)
    print(f"Status: {r.status_code}")
    if r.status_code != 200:
        print("Login failed!")
        print(r.text)
        return
    token = r.json().get("access_token")
    headers = {"Authorization": f"Bearer {token}"}
    print("Token received successfully.")

    # 2. Register New User (Admin Action)
    print("\n2. Registering new analyst user via API...")
    register_data = {
        "email": "analyst_test@rakhack.local",
        "password": "AnalystPassword123!",
        "full_name": "Analyst Jane",
        "role": "analyst",
        "is_active": True
    }
    r = requests.post(f"{BASE_URL}/users/", json=register_data, headers=headers)
    print(f"Status: {r.status_code}")
    print(r.text)
    
    # 3. Create Target
    print("\n3. Creating a new Target...")
    target_data = {
        "email": "victim@company.com",
        "full_name": "John Doe",
        "department": "Engineering"
    }
    r = requests.post(f"{BASE_URL}/targets/", json=target_data, headers=headers)
    print(f"Status: {r.status_code}")
    print(r.text)
    if r.status_code in [200, 201]:
        target_id = r.json().get("_id", r.json().get("id", "UNKNOWN"))
        print(f"Target ID: {target_id}")

        # 4. Create Campaign
        print("\n4. Creating a new Campaign...")
        campaign_data = {
            "name": "Q3 Phishing Test",
            "module_type": "qr_phishing",
            "status": "draft"
        }
        r = requests.post(f"{BASE_URL}/campaigns/", json=campaign_data, headers=headers)
        print(f"Status: {r.status_code}")
        print(r.text)

    print("\n--- Flow Test Complete ---")

if __name__ == "__main__":
    try:
        test_flow()
    except Exception as e:
        print(f"Error: {e}")
