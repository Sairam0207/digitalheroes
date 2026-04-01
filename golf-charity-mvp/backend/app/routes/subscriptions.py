import os
from datetime import datetime, timedelta

from flask import Blueprint, jsonify, request

from ..store import SUBSCRIPTIONS

subscriptions_bp = Blueprint("subscriptions", __name__)


def _demo_subscription(user_id: str, plan: str):
    renewal = (datetime.utcnow() + timedelta(days=30 if plan == "monthly" else 365)).strftime("%Y-%m-%d")
    SUBSCRIPTIONS[user_id] = {
        "plan": plan,
        "status": "active",
        "renewal_date": renewal,
        "stripe_customer_id": None,
        "stripe_subscription_id": None,
    }
    return SUBSCRIPTIONS[user_id]


@subscriptions_bp.post("/checkout-session")
def create_checkout_session():
    data = request.get_json(force=True) or {}
    user_id = data.get("user_id", "demo-user")
    plan = data.get("plan", "monthly")
    stripe_key = os.getenv("STRIPE_SECRET_KEY", "")

    if stripe_key:
        try:
            import stripe

            stripe.api_key = stripe_key
            price_monthly = os.getenv("STRIPE_PRICE_MONTHLY", "")
            price_yearly = os.getenv("STRIPE_PRICE_YEARLY", "")
            price_id = price_monthly if plan == "monthly" else price_yearly
            if not price_id:
                return jsonify({"error": "Configure STRIPE_PRICE_MONTHLY and STRIPE_PRICE_YEARLY"}), 400

            session = stripe.checkout.Session.create(
                mode="subscription",
                line_items=[{"price": price_id, "quantity": 1}],
                success_url=os.getenv("STRIPE_SUCCESS_URL", "http://localhost:5173/dashboard?sub=ok"),
                cancel_url=os.getenv("STRIPE_CANCEL_URL", "http://localhost:5173/subscribe"),
                client_reference_id=user_id,
            )
            return jsonify({"url": session.url, "session_id": session.id})
        except Exception as e:
            return jsonify({"error": str(e)}), 500

    sub = _demo_subscription(user_id, plan)
    return jsonify(
        {
            "demo": True,
            "message": "Stripe not configured — activated demo subscription.",
            "subscription": sub,
        }
    )


@subscriptions_bp.get("/status")
def subscription_status():
    user_id = request.args.get("user_id", "demo-user")
    sub = SUBSCRIPTIONS.get(user_id)
    if not sub:
        return jsonify({"status": "none", "active": False})
    return jsonify({**sub, "active": sub.get("status") == "active"})


@subscriptions_bp.post("/webhook")
def stripe_webhook():
    secret = os.getenv("STRIPE_WEBHOOK_SECRET", "")
    payload = request.data
    sig = request.headers.get("Stripe-Signature", "")

    if not os.getenv("STRIPE_SECRET_KEY"):
        return jsonify({"received": True, "note": "stripe disabled"})

    try:
        import stripe

        stripe.api_key = os.getenv("STRIPE_SECRET_KEY")
        if secret:
            event = stripe.Webhook.construct_event(payload, sig, secret)
        else:
            import json

            event = json.loads(payload.decode("utf-8"))

        etype = event.get("type") if isinstance(event, dict) else event["type"]
        obj = event.get("data", {}).get("object", {}) if isinstance(event, dict) else event["data"]["object"]

        if etype == "checkout.session.completed":
            uid = obj.get("client_reference_id") or obj.get("metadata", {}).get("user_id")
            if uid:
                SUBSCRIPTIONS[uid] = {
                    "plan": "monthly",
                    "status": "active",
                    "renewal_date": (datetime.utcnow() + timedelta(days=30)).strftime("%Y-%m-%d"),
                    "stripe_customer_id": obj.get("customer"),
                    "stripe_subscription_id": obj.get("subscription"),
                }
        return jsonify({"received": True})
    except Exception as e:
        return jsonify({"error": str(e)}), 400
