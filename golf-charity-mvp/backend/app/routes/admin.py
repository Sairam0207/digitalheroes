from flask import Blueprint, jsonify, request

from ..config import Config
from ..store import CHARITIES, DONATIONS, DRAW_HISTORY, EMAIL_LOG, SCORES, SUBSCRIPTIONS, USER_CHARITY, USER_PROFILES
from .. import store as store_mod

admin_bp = Blueprint("admin", __name__)


def _admin_ok():
    return request.headers.get("X-Admin-Key") == Config.ADMIN_KEY


@admin_bp.get("/ping")
def ping_admin():
    return jsonify({"admin": "ok"})


@admin_bp.get("/overview")
def admin_overview():
    if not _admin_ok():
        return jsonify({"error": "Unauthorized"}), 401
    total_users = len(set(SCORES.keys()) | set(USER_CHARITY.keys()) | set(SUBSCRIPTIONS.keys()))
    active_charities = len([c for c in CHARITIES if c["active"]])
    total_draws = len(DRAW_HISTORY)
    total_donations = sum(d["amount_cents"] for d in DONATIONS)
    return jsonify(
        {
            "total_users": total_users,
            "active_charities": active_charities,
            "total_draws": total_draws,
            "total_scores": sum(len(v) for v in SCORES.values()),
            "total_prize_pool": total_draws * 10000,
            "total_donations_cents": total_donations,
            "email_queue_size": len(EMAIL_LOG),
            "jackpot_carry": store_mod.JACKPOT_CARRY,
        }
    )


@admin_bp.get("/users")
def list_users():
    if not _admin_ok():
        return jsonify({"error": "Unauthorized"}), 401
    ids = set(SCORES.keys()) | set(USER_CHARITY.keys()) | set(SUBSCRIPTIONS.keys()) | set(USER_PROFILES.keys())
    users = []
    for uid in sorted(ids):
        users.append(
            {
                "user_id": uid,
                "profile": USER_PROFILES.get(uid, {}),
                "scores_count": len(SCORES.get(uid, [])),
                "subscription": SUBSCRIPTIONS.get(uid),
                "charity": USER_CHARITY.get(uid),
            }
        )
    return jsonify({"users": users})


@admin_bp.patch("/users/<user_id>")
def update_user(user_id):
    if not _admin_ok():
        return jsonify({"error": "Unauthorized"}), 401
    data = request.get_json(force=True) or {}
    if "name" in data or "email" in data:
        USER_PROFILES[user_id] = {**USER_PROFILES.get(user_id, {}), **{k: data[k] for k in ("name", "email", "role") if k in data}}
    if "scores" in data:
        SCORES[user_id] = data["scores"]
    if "subscription" in data:
        SUBSCRIPTIONS[user_id] = {**SUBSCRIPTIONS.get(user_id, {}), **data["subscription"]}
    return jsonify({"user_id": user_id, "ok": True})


@admin_bp.get("/reports/draws")
def report_draws():
    if not _admin_ok():
        return jsonify({"error": "Unauthorized"}), 401
    return jsonify(
        {
            "draws": DRAW_HISTORY,
            "draw_statistics": {"total": len(DRAW_HISTORY)},
        }
    )


@admin_bp.get("/reports/charities")
def report_charities():
    if not _admin_ok():
        return jsonify({"error": "Unauthorized"}), 401
    totals = {}
    for _uid, pref in USER_CHARITY.items():
        cid = pref["charity_id"]
        pct = pref["contribution_percent"]
        totals[cid] = totals.get(cid, 0) + pct
    return jsonify({"charity_contribution_index": totals, "donations": DONATIONS})
