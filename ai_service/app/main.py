from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List

from app.pipelines.rule_based import RuleBasedAnalyzer
from app.pipelines.nlp_ml import NLPMLAnalyzer

app = FastAPI(title="RakHacK AI Analyzer Microservice")

# Initialize pipelines on startup
rule_engine = RuleBasedAnalyzer()
ml_engine = NLPMLAnalyzer()

class AnalysisRequest(BaseModel):
    content: str
    mode: str = "hybrid"  # 'rule-based', 'ml', 'hybrid'

class AnalysisResponse(BaseModel):
    status: str
    score: dict
    flags: List[str]
    explanation: str

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "RakHacK AI Microservice"}

@app.post("/analyze", response_model=AnalysisResponse)
def analyze_content(request: AnalysisRequest):
    if not request.content.strip():
        raise HTTPException(status_code=400, detail="Content cannot be empty")
        
    response_data = {
        "status": "success",
        "score": {},
        "flags": [],
        "explanation": ""
    }

    # Execute Rule-Based
    if request.mode in ["rule-based", "hybrid"]:
        rule_score, rule_flags, rule_explanation = rule_engine.analyze(request.content)
        response_data["score"]["rule_based"] = rule_score
        response_data["flags"].extend(rule_flags)
        response_data["explanation"] += rule_explanation + " "

    # Execute ML
    if request.mode in ["ml", "hybrid"]:
        ml_result = ml_engine.analyze(request.content)
        response_data["score"]["ml_phishing_confidence"] = ml_result["ml_score"]
        if ml_result["classification"] == "phishing":
            response_data["flags"].append("ml_detected_anomalies")
            response_data["explanation"] += f"[ML Warning: {ml_result['ml_score']}% probability of phishing.]"
            
    # Finalize Explanation Formatting
    response_data["explanation"] = response_data["explanation"].strip()
    
    # Ensure unique flags
    response_data["flags"] = list(set(response_data["flags"]))
    
    return response_data
