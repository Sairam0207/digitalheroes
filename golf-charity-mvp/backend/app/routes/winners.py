from datetime import datetime

from flask import Blueprint, jsonify, request

from .. import store as store_mod

winners_bp = Blueprint("winners", __name__)


def _next_id():
    i = store_mod.NEXT_PROOF_ID
    store_mod.NEXT_PROOF_ID += 1
    return i


@winners_bp.post("/proof")
def submit_proof():
    data = request.get_json(force=True)
    user_id = data.get("user_id", "demo-user")
    month_key = data.get("month_key", "")
    image_data_url = data.get("image_data_url", "")
    if not image_data_url or not month_key:
        return jsonify({"error": "month_key and image_data_url required"}), 400

    proof_id = _next_id()
    entry = {
        "id": proof_id,
        "user_id": user_id,
        "month_key": month_key,
        "image_data_url": image_data_url[:500000],
        "status": "pending",
        "payment_status": "pending",
        "notes": "",
        "created_at": datetime.utcnow().isoformat() + "Z",
    }
    store_mod.WINNER_PROOFS.append(entry)
    return jsonify({"message": "Proof submitted", "proof": entry})


@winners_bp.get("/proofs")
def list_proofs():
    admin = request.args.get("admin", "")
    if admin != "1":
        user_id = request.args.get("user_id", "demo-user")
        return jsonify({"proofs": [p for p in store_mod.WINNER_PROOFS if p["user_id"] == user_id]})
    return jsonify({"proofs": store_mod.WINNER_PROOFS})


@winners_bp.patch("/proof/<int:proof_id>/review")
def review_proof(proof_id):
    data = request.get_json(force=True) or {}
    status = data.get("status")
    notes = data.get("notes", "")
    if status not in ("approved", "rejected"):
        return jsonify({"error": "status must be approved or rejected"}), 400
    for p in store_mod.WINNER_PROOFS:
        if p["id"] == proof_id:
            p["status"] = status
            p["notes"] = notes
            return jsonify({"proof": p})
    return jsonify({"error": "Not found"}), 404


@winners_bp.patch("/proof/<int:proof_id>/payout")
def payout_proof(proof_id):
    for p in store_mod.WINNER_PROOFS:
        if p["id"] == proof_id:
            p["payment_status"] = "paid"
            return jsonify({"proof": p})
    return jsonify({"error": "Not found"}), 404
