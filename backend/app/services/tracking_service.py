import re
from user_agents import parse
from app.models.campaign import Campaign
from app.models.target import Target
from app.models.tracking_event import TrackingEvent

def mask_ip(ip_address: str) -> str:
    """Masks the last octet of an IPv4 address for privacy."""
    if not ip_address:
        return "Unknown"
    parts = ip_address.split('.')
    if len(parts) == 4:
        return f"{parts[0]}.{parts[1]}.{parts[2]}.xxx"
    return "Masked"

async def process_tracking_event(
    token: str,
    module_type: str,
    ip: str,
    user_agent_string: str
):
    """
    Background worker to resolve the token, determine the risk, and save the event.
    """
    # 1. Resolve Token to Campaign and Target
    # We must scan campaigns for the matching token.
    # Note: In production, consider a Redis mapping layer for faster O(1) lookups.
    
    # Simple document search (we load all active campaigns, or search nested arrays)
    # Beanie query for elements within array holding unique_token.
    campaigns = await Campaign.find({"targets": {"$elemMatch": {"unique_token": token}}}).to_list()
    
    if not campaigns:
        print(f"Tracking Token {token} not found in any campaign.")
        return
        
    campaign = campaigns[0]
    
    # 2. Extract specific target info
    target_id = None
    for t in campaign.targets:
        if t.unique_token == token:
            target_id = t.target_id
            # Optionally update target status to 'clicked' in campaign memory
            if t.status == "pending" or t.status == "sent":
                t.status = "clicked"
            break
            
    if not target_id:
        return
        
    await campaign.save() # Save the updated target status

    # 3. Parse user agent
    ua = parse(user_agent_string)
    
    # 4. Calculate Risk Score based on module
    risk_impact = 0
    if module_type == "usb":
        risk_impact = 20
    elif module_type in ["qr", "sms"]:
        risk_impact = 15

    # 5. Mask IP
    masked_ip = mask_ip(ip)
    
    # 6. Save tracking event
    event = TrackingEvent(
        campaign_id=str(campaign.id),
        target_id=target_id,
        module_type=module_type,
        event_type="link_clicked" if module_type in ["qr", "sms"] else "file_opened",
        client_ip_masked=masked_ip,
        user_agent=user_agent_string,
        device_type=ua.device.family if ua.device.family else "Unknown",
        browser=ua.browser.family if ua.browser.family else "Unknown",
        os=ua.os.family if ua.os.family else "Unknown",
        risk_impact=risk_impact
    )
    await event.insert()
    
    # 7. Deduct from Target's risk score
    from beanie import PydanticObjectId
    target = await Target.get(PydanticObjectId(target_id))
    if target:
        # Prevent going below 0
        new_score = max(0, target.risk_score - risk_impact)
        target.risk_score = new_score
        await target.save()
