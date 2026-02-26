import os
import pickle
import numpy as np

class NLPMLAnalyzer:
    def __init__(self):
        """
        Initializes the ML models.
        In a real deployment, we load the pre-trained TF-IDF vectorizer
        and the classification model (e.g., Random Forest or Logistic Regression).
        """
        self.model_path = os.path.join(os.path.dirname(__file__), "..", "models", "rf_classifier.pkl")
        self.vectorizer_path = os.path.join(os.path.dirname(__file__), "..", "models", "tfidf_vectorizer.pkl")
        
        # Load models if they exist, otherwise we fallback or mock it for the lab
        self.is_loaded = False
        try:
            if os.path.exists(self.model_path) and os.path.exists(self.vectorizer_path):
                with open(self.model_path, 'rb') as f:
                    self.classifier = pickle.load(f)
                with open(self.vectorizer_path, 'rb') as f:
                    self.vectorizer = pickle.load(f)
                self.is_loaded = True
        except Exception as e:
            print(f"Failed to load ML models: {e}. Running in Mock Mode.")

    def analyze(self, content: str) -> dict:
        """
        Analyzes the text using the ML model.
        Returns a dictionary with probabilities and classification.
        """
        if not self.is_loaded:
            # Provide a mocked response if models are not yet trained/available
            return self._mock_inference(content)
            
        try:
            # 1. Vectorize text
            X_input = self.vectorizer.transform([content])
            
            # 2. Predict Probability
            # [P(Safe), P(Phishing)]
            probabilities = self.classifier.predict_proba(X_input)[0]
            phishing_prob = float(probabilities[1])
            
            # 3. Classify
            classification = "phishing" if phishing_prob > 0.6 else "safe"
            
            return {
                "ml_score": round(phishing_prob * 100, 2),
                "classification": classification,
                "confidence": round(max(probabilities) * 100, 2)
            }
        except Exception as e:
            print(f"Inference error: {e}")
            return self._mock_inference(content)

    def _mock_inference(self, content: str) -> dict:
        """Fallback ML inference logic for lab bootstrapping."""
        lower_content = content.lower()
        phishing_prob = 0.15 # Baseline
        
        if "update your account" in lower_content or "login" in lower_content:
            phishing_prob += 0.40
        if "bit.ly" in lower_content:
            phishing_prob += 0.30
            
        phishing_prob = min(phishing_prob, 0.99)
        
        return {
            "ml_score": round(phishing_prob * 100, 2),
            "classification": "phishing" if phishing_prob > 0.6 else "safe",
            "confidence": 85.0,
            "note": "Mocked ML result (models not found)"
        }
