"""
RakHacK SESF - End-to-End Backend API Test Suite
Tests the complete flow: health → auth → users → targets → campaigns → leaderboard → tracking
"""
import requests
import json
import asyncio

BASE_URL = "http://localhost:8000/api/v1"
ADMIN_EMAIL = "admin_test@rakhack.local"
ADMIN_PASSWORD = "SuperSecretPassword123!"

# ─────────────── HELPERS ────────────────
PASS = "[PASS]"
FAIL = "[FAIL]"
SKIP = "[SKIP]"
results = []

def log(name, passed, detail=""):
    status = PASS if passed else FAIL
    results.append((name, passed, detail))
    print(f"{status} | {name}" + (f" → {detail}" if detail else ""))

def get_auth_header(token):
    return {"Authorization": f"Bearer {token}"}

# ─────────────── TESTS ────────────────

def test_health():
    print("\n── [1] Health Check ──────────────────────────")
    r = requests.get(f"{BASE_URL}/health")
    ok = r.status_code == 200 and r.json().get("status") == "healthy"
    log("GET /health", ok, r.json() if ok else r.text)
    return ok

def test_login():
    print("\n── [2] Authentication ────────────────────────")
    r = requests.post(f"{BASE_URL}/auth/login", data={
        "username": ADMIN_EMAIL,
        "password": ADMIN_PASSWORD,
    })
    ok = r.status_code == 200 and "access_token" in r.json()
    token = r.json().get("access_token") if ok else None
    log("POST /auth/login (admin)", ok, f"token={'PRESENT' if token else 'MISSING'}")
    return token

def test_wrong_login():
    r = requests.post(f"{BASE_URL}/auth/login", data={
        "username": ADMIN_EMAIL,
        "password": "WrongPassword!",
    })
    ok = r.status_code == 401
    log("POST /auth/login (wrong password → 401)", ok, f"status={r.status_code}")

def test_get_me(token):
    print("\n── [3] User Profile ──────────────────────────")
    r = requests.get(f"{BASE_URL}/users/me", headers=get_auth_header(token))
    ok = r.status_code == 200 and r.json().get("email") == ADMIN_EMAIL
    log("GET /users/me", ok, r.json().get("email") if ok else r.text)

def test_create_user(token):
    r = requests.post(f"{BASE_URL}/users/", json={
        "email": "analyst2@rakhack.local",
        "password": "AnalystPass123!",
        "full_name": "Analyst Eve",
        "role": "analyst",
        "is_active": True,
    }, headers=get_auth_header(token))
    ok = r.status_code in [200, 201, 400]  # 400 = already exists (idempotent)
    detail = r.json().get("email", r.json().get("detail", r.text)) if ok else r.text
    log("POST /users/ (create analyst)", ok, detail)

def test_create_target(token):
    print("\n── [4] Target Management ─────────────────────")
    r = requests.post(f"{BASE_URL}/targets/", json={
        "email": "target_e2e@company.com",
        "full_name": "Eve Target",
        "department": "HR",
    }, headers=get_auth_header(token))
    ok = r.status_code in [200, 201, 400]  # 400 = already exists
    if ok and r.status_code in [200, 201]:
        target_id = r.json().get("id")
        log("POST /targets/", True, f"id={target_id}, dept=HR")
        return target_id
    elif r.status_code == 400 and "already exists" in r.text:
        # Fetch existing target
        all_r = requests.get(f"{BASE_URL}/targets/", headers=get_auth_header(token))
        targets = all_r.json()
        existing = next((t for t in targets if t["email"] == "target_e2e@company.com"), None)
        target_id = existing["id"] if existing else None
        log("POST /targets/ (already exists, fetching)", True, f"id={target_id}")
        return target_id
    log("POST /targets/", False, r.text)
    return None

def test_list_targets(token):
    r = requests.get(f"{BASE_URL}/targets/", headers=get_auth_header(token))
    ok = r.status_code == 200 and isinstance(r.json(), list)
    log("GET /targets/", ok, f"count={len(r.json()) if ok else '?'}")

def test_create_campaign(token):
    print("\n── [5] Campaign Management ───────────────────")
    r = requests.post(f"{BASE_URL}/campaigns/", json={
        "name": "E2E QR Test Campaign",
        "module_type": "qr_phishing",
    }, headers=get_auth_header(token))
    ok = r.status_code in [200, 201]
    if ok:
        campaign_id = r.json().get("id")
        log("POST /campaigns/", True, f"id={campaign_id}, type=qr_phishing")
        return campaign_id
    log("POST /campaigns/", False, r.text)
    return None

def test_list_campaigns(token):
    r = requests.get(f"{BASE_URL}/campaigns/", headers=get_auth_header(token))
    ok = r.status_code == 200 and isinstance(r.json(), list)
    log("GET /campaigns/", ok, f"count={len(r.json()) if ok else '?'}")

def test_add_target_to_campaign(token, campaign_id, target_id):
    if not campaign_id or not target_id:
        log("POST /campaigns/{id}/targets", False, "campaign_id or target_id missing")
        return
    r = requests.post(
        f"{BASE_URL}/campaigns/{campaign_id}/targets",
        params={"target_id": target_id},
        headers=get_auth_header(token)
    )
    ok = r.status_code in [200, 201, 400]
    detail = r.json() if ok else r.text
    log("POST /campaigns/{id}/targets", ok, detail)
    token_value = r.json().get("unique_token") if r.status_code in [200, 201] else None
    return token_value

def test_leaderboard(token):
    print("\n── [6] Leaderboard ───────────────────────────")
    r = requests.get(f"{BASE_URL}/leaderboard/departments", headers=get_auth_header(token))
    ok = r.status_code == 200 and "departments" in r.json()
    log("GET /leaderboard/departments", ok,
        f"departments={[d['department'] for d in r.json().get('departments', [])]}" if ok else r.text)

def test_tracking(unique_token):
    print("\n── [7] Tracking Engine ───────────────────────")
    if not unique_token:
        print(f"{SKIP} | GET /track/qr/{{token}} (no token available)")
        return
    r = requests.get(f"{BASE_URL}/track/qr/{unique_token}", allow_redirects=False)
    ok = r.status_code == 302
    log("GET /track/qr/{token} (expect 302 redirect)", ok, f"Location={r.headers.get('location', 'none')}")

def test_usb_payload(token):
    print("\n── [8] USB Payload Module ────────────────────")
    r = requests.get(f"{BASE_URL}/modules/usb/payloads", headers=get_auth_header(token))
    ok = r.status_code == 200
    log("GET /modules/usb/payloads", ok, r.text[:80] if ok else r.text)

def test_unauthorized_access():
    print("\n── [9] Security Checks ───────────────────────")
    r = requests.get(f"{BASE_URL}/campaigns/")
    ok = r.status_code == 401
    log("GET /campaigns/ without token (expect 401)", ok, f"status={r.status_code}")

    r = requests.get(f"{BASE_URL}/targets/")
    ok = r.status_code == 401
    log("GET /targets/ without token (expect 401)", ok, f"status={r.status_code}")

# ─────────────── RUNNER ────────────────

def run_all():
    print("\n" + "="*50)
    print("  RakHacK SESF - E2E Backend Test Suite")
    print("="*50)

    if not test_health():
        print("\n⛔ Health check failed. Is the server running on port 8000?")
        return

    token = test_login()
    if not token:
        print("\n⛔ Login failed. Cannot continue without JWT token.")
        return

    test_wrong_login()
    test_unauthorized_access()
    test_get_me(token)
    test_create_user(token)

    target_id = test_create_target(token)
    test_list_targets(token)

    campaign_id = test_create_campaign(token)
    test_list_campaigns(token)

    unique_token = test_add_target_to_campaign(token, campaign_id, target_id)
    test_leaderboard(token)
    test_tracking(unique_token)
    test_usb_payload(token)

    # ── Summary ──────────────────────
    print("\n" + "="*50)
    print("  RESULTS SUMMARY")
    print("="*50)
    passed = sum(1 for _, p, _ in results if p)
    failed = sum(1 for _, p, _ in results if not p)
    for name, p, detail in results:
        print(f"  {'✅' if p else '❌'} {name}")
    print(f"\n  Total: {passed + failed} | Passed: {passed} | Failed: {failed}")
    print("="*50)

if __name__ == "__main__":
    import io, sys
    buf = io.StringIO()
    old_out = sys.stdout
    sys.stdout = buf
    run_all()
    sys.stdout = old_out
    out = buf.getvalue()
    print(out)
    with open("tests/test_output.log", "w", encoding="utf-8") as f:
        f.write(out)
    print("Full output saved to tests/test_output.log")
