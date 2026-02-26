import io
import qrcode
from qrcode.image.styledpil import StyledPilImage
from qrcode.image.styles.moduledrawers import RoundedModuleDrawer
from qrcode.image.styles.colormasks import SolidFillColorMask

class QRService:
    def __init__(self, base_tracking_url: str = "https://rakhack-lab.local/api/v1/track"):
        self.base_url = base_tracking_url

    def generate_qr(self, token: str, campaign_name: str = "Lab Simulation") -> tuple[io.BytesIO, str]:
        """
        Generates a stylized QR code that embeds the unique tracking URL.
        Returns a BytesIO stream of the PNG and a safe filename.
        """
        tracking_url = f"{self.base_url}/qr/{token}"
        
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_H,
            box_size=10,
            border=4,
        )
        qr.add_data(tracking_url)
        qr.make(fit=True)
        
        # Make it look a bit more "professional" to increase scan likelihood
        img = qr.make_image(
            image_factory=StyledPilImage,
            module_drawer=RoundedModuleDrawer(),
            color_mask=SolidFillColorMask(back_color=(255, 255, 255), front_color=(0, 0, 0))
        )
        
        # Save to buffer
        img_byte_arr = io.BytesIO()
        img.save(img_byte_arr, format='PNG')
        img_byte_arr.seek(0)
        
        safe_name = campaign_name.replace(" ", "_").lower()
        filename = f"{safe_name}_qr_{token}.png"
        
        return img_byte_arr, filename

qr_service = QRService()
