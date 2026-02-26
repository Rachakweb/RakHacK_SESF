# 📂 1. RakHacK SESF - Folder Structure

This document outlines the optimal folder structure for the RakHacK SESF, separated into Frontend (React/Vite) and Backend (FastAPI Python).

---

## 🏗️ Backend Structure (FastAPI)

```text
backend/
├── app/
│   ├── main.py                     # FastAPI application instance & entry point
│   ├── core/                       # Core configuration
│   │   ├── config.py               # Environment variables & constants
│   │   ├── security.py             # Password hashing & JWT token logic
│   │   └── exceptions.py           # Custom exception handlers
│   ├── api/                        # API Routing layer
│   │   ├── deps.py                 # FastAPI dependencies (auth middleware, DB yields)
│   │   └── v1/
│   │       ├── api_router.py       # Main API router aggregating all endpoints
│   │       ├── endpoints/          
│   │       │   ├── auth.py         # Login & Token endpoints
│   │       │   ├── campaigns.py    # Campaign management API
│   │       │   ├── tracking.py     # Central tracking engine endpoints
│   │       │   ├── modules/        # API for specific modules
│   │       │   │   ├── qr.py       # QR Phishing Simulator
│   │       │   │   ├── sms.py      # SMS Phishing Simulator
│   │       │   │   ├── usb.py      # USB Drop Tracker
│   │       │   │   └── ai.py       # AI Content Analyzer integration
│   │       │   └── users.py        # Leaderboard & User management
│   ├── models/                     # Database Models (MongoDB via Beanie or PyMongo)
│   │   ├── user.py
│   │   ├── campaign.py
│   │   ├── tracking_event.py
│   │   └── reports.py
│   ├── schemas/                    # Pydantic validation schemas (In/Out)
│   │   ├── user.py                 # e.g., UserCreate, UserResponse
│   │   ├── campaign.py
│   │   ├── tracking.py
│   │   └── token.py
│   ├── services/                   # Business Logic & External APIs
│   │   ├── twilio_service.py       # Twilio Sandbox SMS sending
│   │   ├── qr_service.py           # Dynamic QR Code generation
│   │   ├── email_service.py        # Email notifications
│   │   ├── leaderboard_service.py  # Gamified scoring logic
│   │   └── ai_analyzer.py          # Interface to AI Microservice
│   ├── db/                         # Database connection & setup
│   │   └── session.py              # MongoDB async client initialization
│   └── tests/                      # Pytest suite
│       ├── conftest.py
│       ├── api/
│       └── crud/
├── .env.example                    # Example environment variables
├── Dockerfile                      # Backend container definition
├── requirements.txt                # Python dependencies
└── pytest.ini                      # Pytest configuration
```

---

## 🎨 Frontend Structure (React + Vite + Tailwind CSS)

```text
frontend/
├── src/
│   ├── main.tsx                    # React DOM render entry
│   ├── App.tsx                     # Main App component & routing definitions
│   ├── assets/                     # Static generic assets (images, logos)
│   │   └── logo-rakhack.svg
│   ├── components/                 # Reusable UI components
│   │   ├── common/                 # Buttons, inputs, modals, cards
│   │   ├── layout/                 # Sidebar, Header, Footer
│   │   ├── dashboard/              # Statistics cards, Recharts wrappers
│   │   └── awareness/              # "You've been phished" micro-training templates
│   ├── pages/                      # Main Page views
│   │   ├── Login.tsx               # Admin/Analyst Login
│   │   ├── Dashboard.tsx           # Main analytics dashboard
│   │   ├── Campaigns/              # Campaign Management views
│   │   │   ├── CampaignList.tsx
│   │   │   ├── CampaignCreate.tsx
│   │   │   └── CampaignDetail.tsx  # Specific campaign metrics
│   │   ├── Modules/                # Specific setup pages
│   │   │   ├── QRModuleSettings.tsx
│   │   │   ├── SMSModuleSettings.tsx
│   │   │   ├── USBModuleSettings.tsx
│   │   │   └── AIAnalyzerPlayground.tsx
│   │   ├── Leaderboard.tsx         # Gamified awareness leaderboard
│   │   └── Reports.tsx             # PDF Generator & Risk distribution
│   ├── store/                      # Global State (Zustand or Redux Toolkit)
│   │   ├── authStore.ts
│   │   └── campaignStore.ts
│   ├── hooks/                      # Custom React hooks
│   │   ├── useAuth.ts
│   │   └── useTrackingData.ts
│   ├── services/                   # API Axios instances and calls
│   │   ├── api.ts                  # Axios configuration with JWT interceptors
│   │   ├── authEndpoints.ts
│   │   └── campaignEndpoints.ts
│   ├── types/                      # TypeScript interfaces and types
│   │   ├── user.ts
│   │   ├── campaign.ts
│   │   └── tracking.ts
│   ├── utils/                      # Helper functions (date formatting, scoring map)
│   │   └── formatting.ts
│   └── styles/                     # Tailwind custom styling & index.css
│       └── index.css               # Global CSS & Tailwind directives
├── index.html                      # HTML Entry
├── package.json                    # NPM Dependencies
├── tsconfig.json                   # TypeScript config
├── vite.config.ts                  # Vite bundler configuration
├── tailwind.config.js              # Tailwind theme configuration
└── Dockerfile                      # Frontend container definition (Nginx)
```

---

## 🧠 AI Microservice Structure (Scikit-Learn/NLP)

```text
ai_service/
├── app/
│   ├── main.py                     # Minimal FastAPI entry point for AI analysis
│   ├── models/                     # Serialized ML Models
│   │   └── phishing_model_rf.pkl   # Random Forest or Logistic Regression model
│   │   └── tfidf_vectorizer.pkl
│   ├── pipelines/                  # Data processing pipelines
│   │   ├── rule_based.py           # Heuristic logic (urgency, TLD checks)
│   │   └── nlp_ml.py               # TF-IDF inference logic
│   └── utils/                      # Text preprocessing (tokenization, stemming)
├── Dockerfile                      # AI Service container
└── requirements.txt                # scikit-learn, nltk, fastapi, uvicorn
```

---

## 🌍 Global Infrastructure Structure

```text
rakhack-sesf/
├── backend/                        # API & Core Logic
├── frontend/                       # Admin Web Panel
├── ai_service/                     # AI Content Analyzer
├── docker-compose.yml              # Local orchestration (Mongo + Redis + Services)
├── .env                            # Global environment vars
├── .gitignore
├── Makefile                        # Shortcuts (make up, make rebuild, make test)
└── README.md                       # Main GitHub Project README
```
