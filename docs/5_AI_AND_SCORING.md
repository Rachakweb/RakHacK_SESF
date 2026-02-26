# 🧠 5. RakHacK SESF - AI & Risk Scoring Engine

The AI Content Analyzer helps the Red Team craft more evasive, convincing phishing simulations (or assists the blue team in evaluating the risk level of organic phishing attempts). It utilizes a Hybrid approach: a deterministic rule-based engine and an optional Machine Learning model.

---

## 1. Rule-Based Scoring Engine (Primary)
Calculates a baseline risk score based on static indicators of compromise (IoCs) and social engineering techniques.

### Logic Flow & Weighted Rules
The engine accepts text and URLs and applies Regex/Keyword checks. Initial Score = $0. It accumulates points up to $100$.

- **Urgency Words (Weight: +25 pts):** "urgent", "immediate action required", "verify your account", "suspend", "24 hours".
- **Suspicious TLDs (Weight: +15 pts):** `.xyz`, `.top`, `.club`, `.info`, `.work` instead of `.com`, `.org`.
- **Display-Name Mismatch (Weight: +30 pts):** E.g., `paypal-support@randomdomain.com` when the display name is `PayPal Support`.
- **Short URL Services (Weight: +20 pts):** `bit.ly`, `tinyurl.com`, `t.co`, `cutt.ly`.
- **Poor Grammar / Spelling (Weight: +10 pts):** Optional check using LanguageTool or simple dictionary checks for known misspellings (e.g., "authentification").

*If Score > 60: Action requires manual review or is classified as high-risk.*

---

## 2. Machine Learning Analyzer (Optional Secondary)
A microservice running a Scikit-Learn pipeline to classify text.

### ML Pipeline Design
1. **Dataset Integration:** Trained on public datasets like the UCI Phishing Website Dataset or Enron Email Dataset.
2. **Text Preprocessing:** Tokenization via `NLTK`, stemming/lemmatization, removing stop words.
3. **Feature Extraction:** `TfidfVectorizer` mapping the raw text into a matrix of TF-IDF features.
4. **Classification Algorithms:** `LogisticRegression` (fast, interpretable) or `RandomForestClassifier` (higher accuracy for non-linear relationships).

### Inference API
The `ai_service` FastAPI microservice exposes `/analyze`:

**Response Format:**
```json
{
  "status": "success",
  "score": {
    "rule_based": 75,
    "ml_confidence_phishing": 0.88
  },
  "flags": ["urgency_word", "short_link", "ml_detected_anomalies"],
  "explanation": "High probability of phishing. Features matched: Bitly link combined with URGENT tone."
}
```

---

## 3. Human-Readable Reporting Engine
After analysis, the backend generates an automatic PDF summary using a library like `pdfkit` or `WeasyPrint`.

- **Visuals:** Recharts-style components are rendered server-side or generated as images and embedded into the report.
- **Micro-Training Tips:** Attached to the end of the report to explain why the content was flagged. "A short link obscure the final destination. Always expand links before clicking."
