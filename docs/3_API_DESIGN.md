# 🌐 3. RakHacK SESF - API Endpoint Design

RESTful endpoints utilizing FastAPI with secure JWT authentication and Role-Based Access Control (RBAC). Base URL: `/api/v1`

---

## 1. Authentication & Users
Endpoints for platform operators (Red Team / Admins).

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/auth/login` | Login and return JWT access token | No |
| `POST` | `/auth/refresh` | Refresh expired JWT token | Yes |
| `GET`  | `/users/me` | Get current user profile | Yes (User) |
| `GET`  | `/users` | List all system users (Analyst/Admin) | Yes (Admin) |
| `POST` | `/users` | Create new system user | Yes (Admin) |

---

## 2. Target Management
Endpoints for managing simulation participants (employees).

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET`  | `/targets` | List all uploaded targets/employees | Yes |
| `POST` | `/targets/bulk` | Bulk upload targets via CSV (Email, Phone) | Yes |
| `GET`  | `/targets/{target_id}` | Get specific target history & stats | Yes |
| `DELETE`| `/targets/{target_id}` | Remove a target from the system | Yes (Admin) |

---

## 3. Campaign Management System
Controls the lifecycle of the simulations.

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET`  | `/campaigns` | List campaigns with filters (status, module) | Yes |
| `POST` | `/campaigns` | Create new campaign (Draft state) | Yes |
| `GET`  | `/campaigns/{id}` | Get specific campaign details | Yes |
| `POST` | `/campaigns/{id}/auth-doc` | Upload Authorization document (Required) | Yes |
| `PUT`  | `/campaigns/{id}/status` | Change status (e.g., Draft -> Active) | Yes |
| `GET`  | `/campaigns/{id}/metrics` | Aggregate metrics (clicks vs sent) | Yes |

---

## 4. Modules (QR, SMS, USB)
Endpoints specific to generating simulation payloads.

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/modules/qr/generate/{campaign_id}/{target_id}` | Generate dynamic QR Code PNG stream | Yes |
| `POST` | `/modules/sms/dispatch/{campaign_id}` | Trigger Twilio SMS sending (Lab specific) | Yes |
| `POST` | `/modules/usb/generate-payload/{campaign_id}` | Generate safe decoy `.doc` or `.exe` with embedded URL | Yes |

---

## 5. Central Tracking Engine (Publicly Reachable)
These endpoints are designed to accept traffic from exactly what we are simulating. **NO AUTHENTICATION** for targets interacting.

| Method | Endpoint | Description | Notes |
|--------|----------|-------------|-------|
| `GET`  | `/track/qr/{token}` | QR code scan tracking redirect | Rate-limited |
| `GET`  | `/track/sms/{token}` | SMS link click tracking redirect | Rate-limited |
| `GET`  | `/track/usb/{token}` | USB decoy file execution ping | Rate-limited |
| `POST` | `/track/awareness/{token}` | Target clicked "I understand" on training page | Rate-limited |

*Note: All `/track/` endpoints instantly redirect the target to the localized awareness training page: `https://rakhack-lab.local/training?type={module_type}`.*

---

## 6. Leaderboard & Gamification

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET`  | `/leaderboard/departments` | Get ranked list of departments by score | Yes |
| `GET`  | `/leaderboard/targets/top` | Get top-performing individuals | Yes |
| `GET`  | `/leaderboard/targets/at-risk` | Get targets with score < 40 | Yes |

---

## 7. AI Content Analyzer Integration

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/ai/analyze` | Request risk-analysis of text/URL content | Yes |
| `GET`  | `/ai/history` | Get recent AI analysis logs | Yes |

*Body for `/ai/analyze`:*
```json
{
  "content": "Dear user, your account is suspended. Click here urgently.",
  "mode": "hybrid" // 'rule-based' | 'ml' | 'hybrid'
}
```
