# 🗄️ 2. RakHacK SESF - Database Schema (MongoDB)

This document outlines the NoSQL database schemas for the RakHacK SESF framework. We use MongoDB to handle the flexibility of varying simulation modules (QR/SMS/USB) and JSON-native tracking data.

---

## 1. `User` Schema (Admin / Analyst)

Handles Authentication and Role-Based Access for managing the framework.

```json
{
  "_id": "ObjectId",
  "email": "admin@rakhack.local",
  "hashed_password": "$2b$12$...",
  "full_name": "Senior Architect",
  "role": "admin",                // 'admin' | 'analyst'
  "is_active": true,
  "created_at": "ISO-8601-Date",
  "last_login": "ISO-8601-Date"
}
```

---

## 2. `Target` Schema (Simulation Participants)

Represents internal staff participating in awareness training.

```json
{
  "_id": "ObjectId",
  "email": "employee@company.com",
  "phone_number": "+1234567890",  // Required for SMS module
  "full_name": "Jane Employee",
  "department": "Finance",
  "risk_score": 85,               // Gamification / Awareness Score (0-100)
  "campaigns_participated": [ "CampaignId1", "CampaignId2" ],
  "created_at": "ISO-8601-Date"
}
```

---

## 3. `Campaign` Schema

Core schema managing the lifecycle of an authorized simulation exercise.

```json
{
  "_id": "ObjectId",
  "name": "Q1 Finance Dept QR Drop",
  "module_type": "qr_phishing",   // 'qr_phishing' | 'sms_phishing' | 'usb_drop'
  "status": "scheduled",          // 'draft' | 'scheduled' | 'active' | 'completed' | 'archived'
  "authorization_document": "s3://rakhack-bucket/auth-docs/q1_auth.pdf", // Mandatory consent file
  "start_date": "ISO-8601-Date",
  "end_date": "ISO-8601-Date",
  "created_by": "AdminId",        // Reference to User
  "targets": [
    {
      "target_id": "TargetId",
      "unique_token": "j39dfk2l", // Used in tracking links
      "status": "pending"         // 'pending' | 'sent' | 'clicked' | 'reported'
    }
  ],
  "base_url": "https://rakhack-lab.local/awareness",
  "created_at": "ISO-8601-Date"
}
```

---

## 4. `TrackingEvent` Schema

A unified schema storing the central tracking engine logs interactions.

```json
{
  "_id": "ObjectId",
  "campaign_id": "CampaignId",
  "target_id": "TargetId",
  "module_type": "usb_drop",
  "event_type": "file_opened",    // 'link_clicked' | 'qr_scanned' | 'file_opened' | 'data_submitted'
  "timestamp": "ISO-8601-Date",
  "client_ip_masked": "192.168.1.xxx", // Partially masked for privacy
  "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)...",
  "device_type": "desktop",       // 'mobile' | 'desktop' | 'tablet'
  "browser": "Chrome",
  "os": "Windows",
  "risk_impact": 15,              // Points to deduct from Leaderboard
  "is_training_completed": false  // If they clicked 'Understood' on the awareness page
}
```

---

## 5. `DepartmentLeaderboard` Schema

Aggregated stats for Gamification. Reduces runtime calculation load on the dashboard.

```json
{
  "_id": "ObjectId",
  "department": "Finance",
  "average_risk_score": 78,
  "total_phished": 12,
  "total_reported": 45,
  "last_updated": "ISO-8601-Date"
}
```

---

## 6. `AIAnalyzerLog` Schema

Stores history of content analyzed by the AI engine.

```json
{
  "_id": "ObjectId",
  "analyzed_content": "URGENT: Password Reset Required click here http://bit.ly/xyz",
  "requested_by": "UserId",
  "timestamp": "ISO-8601-Date",
  "ai_response": {
    "risk_score": 92.5,           // Percentage
    "flagged_rules": ["urgency_word", "short_link"],
    "ml_classification": "phishing",
    "explanation": "Detected 'URGENT' and a Bitly shortened link combined."
  }
}
```
