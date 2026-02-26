"""
RakHacK SESF - Campaign Generation Tools Test
Tests: QR Phishing, Email Link, and USB Payload generation for campaigns
"""
import requests

BASE_URL = "http://localhost:8000/api/v1"
ADMIN_EMAIL = "admin_test@rakhack.local"
ADMIN_PASSWORD = "SuperSecretPassword123!"

results = []

def log(name, passed, detail=""):
    status = "[PASS]" if passed else "[FAIL]"
    results.append((name, passed, detail))
    print(f"{status} | {name}" + (f" --> {detail}" if detail else ""))

def get_token():
    r = requests.post(f"{BASE_URL}/auth/login", data={
        "username": ADMIN_EMAIL, "password": ADMIN_PASSWORD
    })
    assert r.status_code == 200, f"Login failed: {r.text}"
    return r.json()["access_token"]

def auth(token):
    return {"Authorization": f"Bearer {token}"}

def get_or_create_target(token, email, full_name, department):
    r = requests.post(f"{BASE_URL}/targets/", json={
        "email": email, "full_name": full_name, "department": department
    }, headers=auth(token))
    if r.status_code in [200, 201]:
        return r.json()["id"]
    # Already exists - fetch list and find
    targets = requests.get(f"{BASE_URL}/targets/", headers=auth(token)).json()
    t = next((x for x in targets if x["email"] == email), None)
    assert t, f"Target {email} not found and could not be created: {r.text}"
    return t["id"]

def create_campaign(token, name, module_type):
    r = requests.post(f"{BASE_URL}/campaigns/", json={
        "name": name, "module_type": module_type
    }, headers=auth(token))
    assert r.status_code in [200, 201], f"Campaign creation failed: {r.text}"
    return r.json()["id"]

def add_target_to_campaign(token, campaign_id, target_id):
    r = requests.post(
        f"{BASE_URL}/campaigns/{campaign_id}/targets",
        params={"target_id": target_id},
        headers=auth(token)
    )
    assert r.status_code in [200, 201, 400], f"Add target failed: {r.text}"
    if r.status_code == 400 and "already" in r.text:
        return "existing_token"
    return r.json().get("unique_token")

def run():
    print("\n" + "="*55)
    print("  RakHacK SESF - Campaign Module Generation Tests")
    print("="*55)

    token = get_token()
    print(f"\n[OK] Authenticated as {ADMIN_EMAIL}")

    # ── Set up shared target ────────────────────────────────
    target_id = get_or_create_target(
        token,
        email="gen_test@target.local",
        full_name="Gen Tester",
        department="Security"
    )
    print(f"[OK] Shared target ID: {target_id}")

    # ── 1. QR PHISHING ─────────────────────────────────────
    print("\n-- [1] QR Phishing Module --")
    qr_campaign_id = create_campaign(token, "QR Gen Test Campaign", "qr_phishing")
    log("Create QR campaign", True, f"id={qr_campaign_id}")

    add_target_to_campaign(token, qr_campaign_id, target_id)
    log("Add target to QR campaign", True)

    r = requests.get(
        f"{BASE_URL}/modules/qr/generate/{qr_campaign_id}/{target_id}",
        headers=auth(token)
    )
    ok = r.status_code == 200 and "image/png" in r.headers.get("Content-Type", "")
    content_disp = r.headers.get("Content-Disposition", "")
    log("GET /modules/qr/generate → PNG image", ok,
        f"Content-Type={r.headers.get('Content-Type')}, size={len(r.content)}B" if ok else r.text[:200])

    r2 = requests.get(f"{BASE_URL}/modules/qr/info", headers=auth(token))
    log("GET /modules/qr/info", r2.status_code == 200, r2.json().get("module") if r2.status_code == 200 else r2.text)

    # ── 2. EMAIL LINK ───────────────────────────────────────
    print("\n-- [2] Email Link Module --")
    email_campaign_id = create_campaign(token, "Email Link Gen Test", "email_link")
    log("Create Email campaign", True, f"id={email_campaign_id}")

    add_target_to_campaign(token, email_campaign_id, target_id)
    log("Add target to Email campaign", True)

    # HTML template
    r = requests.get(
        f"{BASE_URL}/modules/email/generate/{email_campaign_id}/{target_id}?format=html",
        headers=auth(token)
    )
    ok = r.status_code == 200 and "text/html" in r.headers.get("Content-Type", "")
    log("GET /modules/email/generate?format=html", ok,
        f"size={len(r.content)}B" if ok else r.text[:200])

    # Plain link
    r = requests.get(
        f"{BASE_URL}/modules/email/generate/{email_campaign_id}/{target_id}?format=link",
        headers=auth(token)
    )
    ok = r.status_code == 200
    log("GET /modules/email/generate?format=link", ok,
        r.text.strip() if ok else r.text[:200])

    r2 = requests.get(f"{BASE_URL}/modules/email/link-info", headers=auth(token))
    log("GET /modules/email/link-info", r2.status_code == 200,
        r2.json().get("module") if r2.status_code == 200 else r2.text)

    # ── 3. USB PAYLOAD ──────────────────────────────────────
    print("\n-- [3] USB Payload Module --")
    usb_campaign_id = create_campaign(token, "USB Drop Gen Test", "usb_drop")
    log("Create USB campaign", True, f"id={usb_campaign_id}")

    add_target_to_campaign(token, usb_campaign_id, target_id)
    log("Add target to USB campaign", True)

    # HTML decoy
    r = requests.get(
        f"{BASE_URL}/modules/usb/generate/{usb_campaign_id}/{target_id}?payload_type=html",
        headers=auth(token)
    )
    ok = r.status_code == 200
    log("GET /modules/usb/generate?payload_type=html", ok,
        f"size={len(r.content)}B" if ok else r.text[:200])

    # BAT script
    r = requests.get(
        f"{BASE_URL}/modules/usb/generate/{usb_campaign_id}/{target_id}?payload_type=bat",
        headers=auth(token)
    )
    ok = r.status_code == 200
    log("GET /modules/usb/generate?payload_type=bat", ok,
        f"size={len(r.content)}B" if ok else r.text[:200])

    r2 = requests.get(f"{BASE_URL}/modules/usb/payloads", headers=auth(token))
    log("GET /modules/usb/payloads", r2.status_code == 200,
        str(r2.json().get("payload_types", "?")) if r2.status_code == 200 else r2.text)

    # ── Summary ─────────────────────────────────────────────
    print("\n" + "="*55)
    print("  GENERATION TEST RESULTS")
    print("="*55)
    passed = sum(1 for _, p, _ in results if p)
    failed = sum(1 for _, p, _ in results if not p)
    for name, p, detail in results:
        icon = "[PASS]" if p else "[FAIL]"
        print(f"  {icon} {name}")
    print(f"\n  Total: {passed+failed} | Passed: {passed} | Failed: {failed}")
    print("="*55)

    with open("tests/gen_output.log", "w", encoding="utf-8") as f:
        for name, p, detail in results:
            f.write(f"{'PASS' if p else 'FAIL'} | {name} --> {detail}\n")
        f.write(f"\nTotal: {passed+failed} | Passed: {passed} | Failed: {failed}\n")

if __name__ == "__main__":
    try:
        run()
    except Exception as e:
        print(f"\n[ERROR] {e}")
        import traceback; traceback.print_exc()
