import re
from typing import Dict, List, Tuple

class RuleBasedAnalyzer:
    def __init__(self):
        # Weights and indicators
        self.urgency_words = [
            "urgent", "immediate action required", "verify your account", 
            "suspend", "24 hours", "password expiring", "final notice",
            "account blocked", "unauthorized login"
        ]
        
        self.suspicious_tlds = [
            ".xyz", ".top", ".club", ".info", ".work", ".cf", ".tk", ".ml", ".gq", ".ga"
        ]
        
        self.short_link_domains = [
            "bit.ly", "tinyurl.com", "t.co", "cutt.ly", "ow.ly", "is.gd"
        ]
        
    def analyze(self, content: str) -> Tuple[float, List[str], str]:
        """
        Calculates a baseline risk score based on static IoCs and SE techniques.
        Returns: (score, list_of_flags, explanation)
        """
        score = 0.0
        flags = []
        explanation_parts = []
        
        lower_content = content.lower()
        
        # 1. Check Urgency (Max +25 pts)
        urgency_found = any(word in lower_content for word in self.urgency_words)
        if urgency_found:
            score += 25.0
            flags.append("urgency_word")
            explanation_parts.append("Contains urgent language designed to bypass critical thinking.")
            
        # 2. Extract URLs (basic regex)
        urls = re.findall(r'(https?://[^\s]+)', lower_content)
        
        has_suspicious_tld = False
        has_short_link = False
        
        for url in urls:
            # Check TLD
            if any(url.endswith(tld) or (tld + "/") in url for tld in self.suspicious_tlds):
                has_suspicious_tld = True
                
            # Check Short link
            if any(domain in url for domain in self.short_link_domains):
                has_short_link = True
                
        if has_suspicious_tld:
            score += 15.0
            flags.append("suspicious_tld")
            explanation_parts.append("URL uses a low-reputation top-level domain commonly used by threat actors.")
            
        if has_short_link:
            score += 20.0
            flags.append("short_link")
            explanation_parts.append("Utilizes a URL shortener which obscures the final destination.")
            
        # 3. Check for specific spoofed brands (Optional rule +30 pts)
        spoofed_brands = ["paypal", "microsoft", "apple", "netflix", "amazon", "dhl"]
        # Basic check if brand is mentioned but link doesn't officially match (simplified)
        for brand in spoofed_brands:
            if brand in lower_content:
                # If they say microsoft but there's a shady link
                if urls and not any(f"{brand}.com" in u for u in urls):
                    score += 30.0
                    flags.append("display_name_mismatch")
                    explanation_parts.append(f"Mentions brand '{brand}' but URLs do not match official domains.")
                    break # Only apply once

        # Cap score at 100
        final_score = min(score, 100.0)
        
        explanation = " ".join(explanation_parts) if explanation_parts else "No immediate rule-based threats detected."
        
        return final_score, flags, explanation
