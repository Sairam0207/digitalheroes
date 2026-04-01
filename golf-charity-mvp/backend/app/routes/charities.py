from datetime import datetime

from flask import Blueprint, jsonify, request

from ..config import Config
from ..store import CHARITIES, DONATIONS, USER_CHARITY
from .. import store as store_mod

charities_bp = Blueprint("charities", __name__)


def _admin_ok():
    return request.headers.get("X-Admin-Key") == Config.ADMIN_KEY


@charities_bp.get("")
def list_charities():
    q = request.args.get("q", "").strip().lower()
    featured_only = request.args.get("featured", "").lower() == "1"
    charities = [c for c in CHARITIES if c["active"]]
    if featured_only:
        charities = [c for c in charities if c.get("featured")]
    if q:
        charities = [c for c in charities if q in c["name"].lower() or q in c["description"].lower()]
    return jsonify({"charities": charities})


@charities_bp.get("/selected")
def selected_charity():
    user_id = request.args.get("user_id", "demo-user")
    selected = USER_CHARITY.get(user_id)
    if not selected:
        return jsonify({"selected": None})
    charity = next((item for item in CHARITIES if item["id"] == selected["charity_id"]), None)
    return jsonify({"selected": selected, "charity": charity})


@charities_bp.get("/<int:charity_id>")
def get_charity(charity_id):
    charity = next((c for c in CHARITIES if c["id"] == charity_id), None)
    if not charity:
        return jsonify({"error": "Not found"}), 404
    return jsonify({"charity": charity})


@charities_bp.post("/select")
def select_charity():
    data = request.get_json(force=True)
    percent = int(data["contribution_percent"])
    if percent < 10:
        return jsonify({"error": "Contribution must be at least 10%"}), 400

    USER_CHARITY[data["user_id"]] = {
        "charity_id": data["charity_id"],
        "contribution_percent": percent,
    }
    return jsonify({"message": "Preference saved"})


@charities_bp.post("/donate")
def independent_donation():
    """PRD: independent donation option (not tied to gameplay)."""
    data = request.get_json(force=True) or {}
    amount_cents = int(data.get("amount_cents", 0))
    if amount_cents < 100:
        return jsonify({"error": "Minimum donation $1.00"}), 400
    cid = data.get("charity_id")
    user_id = data.get("user_id", "demo-user")
    entry = {
        "id": store_mod.NEXT_DONATION_ID,
        "user_id": user_id,
        "charity_id": cid,
        "amount_cents": amount_cents,
        "created_at": datetime.utcnow().isoformat() + "Z",
    }
    store_mod.NEXT_DONATION_ID += 1
    DONATIONS.append(entry)
    return jsonify({"message": "Thank you", "donation": entry})


@charities_bp.post("/admin")
def admin_create_charity():
    if not _admin_ok():
        return jsonify({"error": "Unauthorized"}), 401
    data = request.get_json(force=True) or {}
    cid = store_mod.NEXT_CHARITY_ID
    store_mod.NEXT_CHARITY_ID += 1
    charity = {
        "id": cid,
        "name": data.get("name", "New Charity"),
        "active": data.get("active", True),
        "description": data.get("description", ""),
        "featured": data.get("featured", False),
        "image_url": data.get("image_url", ""),
        "events": data.get("events", []),
    }
    CHARITIES.append(charity)
    return jsonify({"charity": charity})


@charities_bp.put("/admin/<int:charity_id>")
def admin_update_charity(charity_id):
    if not _admin_ok():
        return jsonify({"error": "Unauthorized"}), 401
    data = request.get_json(force=True) or {}
    for c in CHARITIES:
        if c["id"] == charity_id:
            c.update({k: data[k] for k in ("name", "active", "description", "featured", "image_url", "events") if k in data})
            return jsonify({"charity": c})
    return jsonify({"error": "Not found"}), 404


@charities_bp.delete("/admin/<int:charity_id>")
def admin_delete_charity(charity_id):
    if not _admin_ok():
        return jsonify({"error": "Unauthorized"}), 401
    for c in CHARITIES:
        if c["id"] == charity_id:
            c["active"] = False
            return jsonify({"message": "Deactivated"})
    return jsonify({"error": "Not found"}), 404
