from datetime import datetime

from flask import Blueprint, jsonify, request

from ..store import EMAIL_LOG

notifications_bp = Blueprint("notifications", __name__)


@notifications_bp.post("/email")
def queue_email():
    """PRD: email notifications — logs when SMTP not configured."""
    data = request.get_json(force=True) or {}
    entry = {
        "to": data.get("to", ""),
        "subject": data.get("subject", ""),
        "body": data.get("body", ""),
        "created_at": datetime.utcnow().isoformat() + "Z",
    }
    EMAIL_LOG.append(entry)
    return jsonify({"queued": True, "id": len(EMAIL_LOG)})
