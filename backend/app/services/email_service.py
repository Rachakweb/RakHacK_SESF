"""
Email Link Phishing Service
Generates unique tracked phishing URLs for email campaigns.
"""
import io
import secrets
from dataclasses import dataclass

class EmailLinkService:
    def __init__(self, base_tracking_url: str = "http://localhost:8000/api/v1/track"):
        self.base_url = base_tracking_url

    def generate_phishing_link(self, token: str) -> str:
        """
        Returns the unique tracking URL to embed in a phishing email.
        When a target clicks this link, the tracking engine logs the event.
        """
        return f"{self.base_url}/sms/{token}"

    def generate_email_template(
        self,
        token: str,
        target_name: str = "Colleague",
        campaign_name: str = "Security Test",
        sender_alias: str = "IT Support Team",
        subject: str = "Action Required: Verify Your Account",
        lure_body: str = None,
    ) -> tuple[io.BytesIO, str]:
        """
        Generates a full HTML email template with the tracking link embedded.
        Returns (BytesIO of HTML content, filename).
        """
        tracking_url = self.generate_phishing_link(token)

        if lure_body is None:
            lure_body = f"""
            <p>Dear {target_name},</p>
            <p>As part of our ongoing security initiative, we require all employees to verify
            their account credentials by <strong>end of business today</strong>.</p>
            <p>Please click the link below to complete the verification process:</p>
            <p style="text-align:center;">
                <a href="{tracking_url}" style="
                    background-color:#0070f3;
                    color:#fff;
                    padding:12px 24px;
                    text-decoration:none;
                    border-radius:4px;
                    font-weight:bold;
                    display:inline-block;
                ">
                    Verify My Account Now →
                </a>
            </p>
            <p>If you did not initiate this request, please ignore this email and contact IT support.</p>
            <p>Best regards,<br><strong>{sender_alias}</strong></p>
            """

        html = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>{subject}</title>
<style>
  body {{ font-family: Arial, sans-serif; background-color: #f4f4f9; margin: 0; padding: 20px; color: #333; }}
  .container {{ max-width: 580px; margin: 0 auto; background: #fff; border: 1px solid #ddd;
                border-radius: 6px; padding: 32px; }}
  .header {{ background: #003366; color: #fff; padding: 16px 24px; border-radius: 4px 4px 0 0;
             font-size: 18px; font-weight: bold; margin: -32px -32px 24px; }}
  .footer {{ margin-top: 24px; font-size: 11px; color: #aaa; text-align: center; }}
</style>
</head>
<body>
  <div class="container">
    <div class="header">🔐 {subject}</div>
    {lure_body}
    <div class="footer">
      This message was sent on behalf of {campaign_name}.<br>
      Tracking ID: {token}
    </div>
  </div>
</body>
</html>"""

        stream = io.BytesIO(html.encode("utf-8"))
        safe_name = campaign_name.replace(" ", "_").lower()
        filename = f"{safe_name}_email_{token}.html"
        return stream, filename

    def generate_plaintext_link(self, token: str, campaign_name: str) -> tuple[io.BytesIO, str]:
        """
        Returns a plain-text file listing the tracking URL for easy use in mass mailers.
        """
        tracking_url = self.generate_phishing_link(token)
        content = f"Campaign: {campaign_name}\nTracking Token: {token}\nPhishing URL: {tracking_url}\n"
        stream = io.BytesIO(content.encode("utf-8"))
        return stream, f"link_{token}.txt"

email_service = EmailLinkService()
