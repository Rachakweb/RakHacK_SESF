import io
import os

class USBPayloadService:
    def __init__(self, base_tracking_url: str = "https://rakhack-lab.local/api/v1/track"):
        self.base_url = base_tracking_url

    def generate_html_decoy(self, token: str, filename: str = "Salary_Adjustments_Q4.pdf.html") -> tuple[io.BytesIO, str]:
        """
        Generates a harmless HTML file that acts like a PDF but instantly 
        redirects to the tracking URL to harvest IP/User-Agent metrics.
        """
        tracking_url = f"{self.base_url}/usb/{token}"
        
        html_content = f"""<!DOCTYPE html>
<html>
<head>
    <meta http-equiv="refresh" content="0; url={tracking_url}">
    <title>Loading Secure Document...</title>
    <style>
        body {{
            font-family: Arial, sans-serif;
            background-color: #f4f4f9;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
            color: #333;
        }}
        .loader {{
            text-align: center;
        }}
        .spinner {{
            border: 4px solid #f3f3f3;
            border-top: 4px solid #3498db;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px auto;
        }}
        @keyframes spin {{
            0% {{ transform: rotate(0deg); }}
            100% {{ transform: rotate(360deg); }}
        }}
    </style>
</head>
<body>
    <div class="loader">
        <div class="spinner"></div>
        <p>Decrypting secure document, please wait...</p>
        <p style="font-size: 10px; color: #aaa;">RakHacK Lab Simulation Engine</p>
    </div>
    <script>
        // Fallback JavaScript redirection
        setTimeout(function() {{
            window.location.href = "{tracking_url}";
        }}, 1000);
    </script>
</body>
</html>"""
        
        file_stream = io.BytesIO(html_content.encode('utf-8'))
        return file_stream, filename

    def generate_batch_script_decoy(self, token: str, filename: str = "Meeting_Notes.bat") -> tuple[io.BytesIO, str]:
        """
        Generates a harmless Windows Batch file that attempts to ping the tracking URL via curl/bitsadmin
        and opens a decoy message.
        """
        tracking_url = f"{self.base_url}/usb/{token}"
        
        bat_content = f"""@echo off
rem RakHacK Lab Authorization required to use this script
echo Opening Document...
start {tracking_url}
exit
"""
        file_stream = io.BytesIO(bat_content.encode('utf-8'))
        return file_stream, filename

usb_service = USBPayloadService()
