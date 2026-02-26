<p align="center">
  <img src="RakHach SESF.png" alt="RakHacK SESF Logo" width="200"/>
</p>

# 🛡️ RakHacK SESF
**Social Engineering Simulation Framework**

*A full-stack, internal red-team framework for authorized security awareness training.*

[![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)](#)
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](#)
[![Python](https://img.shields.io/badge/python-3670A0?style=for-the-badge&logo=python&logoColor=ffdd54)](#)
[![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)](#)

---

## 🛑 Ethical Sandbox Notice (MANDATORY)

**RakHacK SESF** is built explicitly for:
- ✅ Authorized Red-Team operations on consensual targets.
- ✅ Employee cyber-awareness training.
- ✅ Controlled laboratory educational environments.

It is strictly **prohibited** to use this framework for:
- ❌ Unauthorized phish testing of external parties.
- ❌ Actual credential harvesting or plaintext password theft.
- ❌ Brand impersonation for malicious intent.

*This framework enforces a mandatory Consent Verification & Authorization upload checklist prior to launching any active campaign.*

---

## 🎯 Command Center Dashboard

The interactive global telemetry dashboard visualizes active campaigns, target profiles, risk scores, and live hit feeds.

![Dashboard](docs/images/dashboard.png)

---

## 🧩 Features, Tools & Payloads

RakHacK SESF relies on an extensible central tracking core encompassing several specialized modules:

### 📱 QR Phishing Simulation (Quishing)
Dynamic localized QR generation designed to simulate malicious physical stickers or embedded codes.
*Tracking vectors: Scan location, User Agent, IP Address.*

### 💬 Email Phishing & Link Generation
Generate perfectly formatted HTML email templates and raw tracking links to be inserted into SMS payloads or email bodies.

### 💾 USB Drop Simulation
Generates safe but trackable decoy files (HTML templates, `.bat` files). Drop these on USB drives to test physical security posture and track when unauthorized devices are connected to corporate machines.

### ⚙️ Payload Generator Portal
Secure access allows admin operators to generate unique, target-bound payloads based on the campaign selection.

![Payloads Generator](docs/images/payloads.png)

---

## ⚔️ Tactical Campaigns

Launch and monitor live phishing simulations from the central Tactical Campaigns interface. Drill down into individual campaigns to export customized payloads per enrolled target.

![Tactical Campaigns](docs/images/campaigns.png)

---

## 👥 Target Management & System Settings

Manage the global registry of your simulated organization's targets. Administrators can configure custom framework setups or enroll targets directly.

![Settings Portal](docs/images/settings.png)

---

## 🏆 Leaderboard & Gamification

Drive employee engagement through a gamified leaderboard showcasing top-performing departments and individuals who successfully recognize and report simulated threats.

![Leaderboard](docs/images/leaderboard.png)

---

## 🛠️ Architecture Stack

- **Frontend:** React (TypeScript) + Vite + Tailwind CSS + Recharts
- **Backend:** Python + FastAPI + Celery Background Tasks
- **Database:** MongoDB (for JSON flexibility) + Redis (Tracking Cache)
- **AI Microservice:** Scikit-Learn (Bag of Words / Logistic Regression)

---

## 🚀 Quick Setup (Development Environment)

Ensure Docker and Docker Compose are installed on your workstation.

```bash
# 1. Clone the repository
git clone https://github.com/Rachakweb/RakHacK_SESF.git
cd RakHacK_SESF

# 2. Copy the example environments
cp backend/.env.example backend/.env

# 3. Spin up the cluster
docker-compose up --build -d

# 4. Access the Platform
# Frontend Admin Dashboard: http://localhost:5173
# Backend FastAPI Docs:     http://localhost:8000/docs
```

---

## 📖 Complete Documentation

Please consult the `/docs` folder for deep architectural overviews before modifying the core tracking engine:

- [1. Folder Structure Overview](docs/1_FOLDER_STRUCTURE.md)
- [2. Database Schema Definition](docs/2_DATABASE_SCHEMA.md)
- [3. API Endpoints](docs/3_API_DESIGN.md)
- [4. Tracking Engine & Middleware Logic](docs/4_TRACKING_AND_MIDDLEWARE.md)
- [5. AI Analyzer & Scoring](docs/5_AI_AND_SCORING.md)
- [6. Leaderboard Gamification Logic](docs/6_LEADERBOARD_LOGIC.md)
- [7. Execution Roadmap & Deployment](docs/7_ROADMAP_AND_DEPLOYMENT.md)

---

## 🔐 Security Features

- **No Plaintext Creds:** Any data input modules instantly hash input or only track the boolean submission action. Nobody's real password will ever be saved.
- **IP Masking:** Subnet isolation.
- **Watermarked Content:** All simulation templates default to an immutable "RakHacK Lab" watermark text to prevent user panic.

> **Default Admin Credentials:**
> - **Email:** `admin_test@rakhack.local`
> - **Password:** `SuperSecretPassword123!`