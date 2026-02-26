# 📡 4. RakHacK SESF - Tracking Engine & Middleware Logic

The Central Tracking Engine is responsible for capturing target interactions (scans, clicks, file executions) without storing highly sensitive PII beyond what is necessary for the simulation report.

---

## 1. Token Generation Logic

Every target in a specific campaign gets a unique, non-sequential tracker token to prevent enumeration attacks.

**Algorithm:**
1. Concatenate `CampaignID` + `TargetID` + `SecretSalt`.
2. Hash using SHA-256.
3. Base62 encode the hash.
4. Truncate to 8-10 characters (e.g., `aB7k9Pq2`).

**Generated Link Example:**
- QR: `https://rakhack-lab.local/track/qr/aB7k9Pq2`
- SMS: `https://rakhack-lab.local/track/sms/aB7k9Pq2`
- USB: `https://rakhack-lab.local/track/usb/aB7k9Pq2`

---

## 2. Tracking Middleware Execution Flow

When a target visits a tracking URL, the FastAPI backend processes the request *before* returning a response.

### Step-by-Step Flow:
1. **Token Validation:** Lookup the `aB7k9Pq2` token in the Redis cache. If not found, fall back to MongoDB.
2. **Expiry Check:** Ensure the Campaign is strictly in the `'active'` state. If `'completed'` or expired, redirect to a safe generic page to prevent late tracking.
3. **Data Extraction:**
   - **IP Address:** Extract `X-Forwarded-For` or `Client-IP`.
   - **User-Agent:** Parse using standard Python utilities (e.g., `user-agents` library).
4. **Data Masking (Privacy):**
   - Mask the last octet of the IP (e.g., `192.168.1.45` -> `192.168.1.xxx`).
5. **Database Write (Async):**
   - Push the event into an asynchronous task queue (e.g., Celery or FastAPI BackgroundTasks) to prevent blocking the HTTP response.
6. **Redirect:**
   - Instantly return an HTTP `302 Found` redirecting the user to the interactive Awareness Training page.

---

## 3. Python FastAPI Tracking Example

```python
from fastapi import APIRouter, Request, BackgroundTasks, HTTPException
from fastapi.responses import RedirectResponse
from app.services.tracking_service import process_tracking_event

router = APIRouter()

@router.get("/track/{module_type}/{token}")
async def handle_tracking(
    module_type: str, 
    token: str, 
    request: Request,
    background_tasks: BackgroundTasks
):
    # 1. Validate module type
    if module_type not in ["qr", "sms", "usb"]:
        raise HTTPException(status_code=400, detail="Invalid module")

    # 2. Extract Data
    raw_ip = request.client.host
    user_agent_string = request.headers.get("user-agent", "Unknown")

    # 3. Offload logging to background task to ensure fast redirect
    background_tasks.add_task(
        process_tracking_event, 
        token=token, 
        module_type=module_type, 
        ip=raw_ip, 
        user_agent=user_agent_string
    )

    # 4. Redirect Target to localized awareness training page
    awareness_url = f"https://rakhack-lab.local/training?src={module_type}"
    return RedirectResponse(url=awareness_url, status_code=302)
```

---

## 4. USB Drop Tracking Nuances
For the USB module, the decoy file (e.g., an HTML file pretending to be a PDF, or a macro-less decoy `.exe`) simply opens the system's default web browser and navigates to the tracking URL.

*Note: No active malware or payload dropping is ever used. The entire "exploit" is merely navigating to the tracked URL.*
