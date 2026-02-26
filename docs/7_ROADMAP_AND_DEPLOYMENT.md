# 🚀 7. RakHacK SESF - Roadmap, Deployment & SaaS Scaling

This document outlines the strategic 8–10 week build plan, deployment architecture, and future scaling considerations for a multi-tenant SaaS adaptation.

---

## 1. Step-by-Step Build Roadmap (8–10 Weeks)

### Phase 1: Foundation (Weeks 1-2)
- **Goal:** Core API, Database, Auth, and Basic Frontend structure.
- **Tasks:**
  - Setup FastAPI backend and React/Tailwind frontend repositories.
  - Implement JWT Auth, User, and Target collections in MongoDB.
  - Build the layout and routing for the Admin Dashboard.
  - Set up local Docker-Compose environment for seamless testing.

### Phase 2: Central Engine & QR Module (Weeks 3-4)
- **Goal:** The Tracking Engine and the first simulation module.
- **Tasks:**
  - Build `TrackingEvent` API and redirect middleware logic.
  - Implement the QR Phishing module (generation of images and campaign linking).
  - Develop the Awareness Training Landing Page.
  - **Milestone:** First end-to-end QR internal test.

### Phase 3: Expansion & Rules (Weeks 5-6)
- **Goal:** Add SMS/USB tracking and the Rule-Based AI engine.
- **Tasks:**
  - Integrate Twilio Sandbox for SMS module.
  - Develop the safe USB decoy generator logic (HTML/Docs).
  - Implement heuristic Rules-based analysis.

### Phase 4: Gamification & Insights (Weeks 7-8)
- **Goal:** Render actionable data.
- **Tasks:**
  - Write Leaderboard Point deduction background tasks.
  - Implement Recharts visual dashboards.
  - Add PDF Report Generation (Campaign Summary) endpoint.

### Phase 5: Hardening & Optional ML (Weeks 9-10)
- **Goal:** Prepare the lab environment for real deployment.
- **Tasks:**
  - Train and integrate Scikit-Learn `RandomForest` model via separate Docker service.
  - Enforce Rate-limiting, IP Masking, and Content Security Policies.
  - Comprehensive Pytest test cases.

---

## 2. Deployment Architecture (Docker-Ready)

Designed for a secure internal Lab server (e.g., Ubuntu Linux host).

### Production `docker-compose.yml`

```yaml
version: '3.8'

services:
  # Internal DB
  mongodb:
    image: mongo:6.0
    restart: always
    volumes:
      - ./data/mongo:/data/db
    ports:
      - "27017:27017" # Bound to localhost on the host machine only

  redis:
    image: redis:7-alpine
    restart: always
    ports:
      - "6379:6379"

  # Core API Hub
  backend:
    build: ./backend
    restart: always
    depends_on:
      - mongodb
      - redis
    environment:
      - MONGO_URI=mongodb://mongodb:27017/rakhack_db
      - REDIS_URI=redis://redis:6379
      - JWT_SECRET=StrongRandomKeyLabOnly

  # Minimal AI Inference Service
  ai-analyzer:
    build: ./ai_service
    restart: always

  # Reverse Proxy & Frontend Serving
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./frontend/dist:/usr/share/nginx/html
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - backend
```

---

## 3. SaaS Scaling Suggestion (Future V2.0)

If migrating RakHacK SESF from an internal Lab Tool to a B2B SaaS platform (serving multiple client organizations):

- **Database:** Migrate from single-DB MongoDB to a multi-tenant pattern (e.g., separating tenants by Database instances or strictly enforced `tenant_id` indexing).
- **Orchestration:** Transition from Docker-Compose to Kubernetes (K8s). Scale the Tracking API pods independently from AI modules due to high burst traffic during large simulations.
- **Data Engineering:** Offload Tracking Event inserts to an Event Streaming platform (Apache Kafka or AWS Kinesis) to handle high-throughput without locking primary databases.
- **CDN:** Push localized Awareness Training static pages to a global CDN (Cloudflare) to handle traffic spikes globally.
