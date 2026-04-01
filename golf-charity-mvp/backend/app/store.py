# In-memory store (swap for Supabase persistence in production).
SCORES = {}
USER_CHARITY = {}
USER_PROFILES = {}  # user_id -> {name, email, role}
SUBSCRIPTIONS = {}  # user_id -> {plan, status, renewal_date, stripe_customer_id, stripe_subscription_id}
DONATIONS = []  # {id, user_id, charity_id, amount_cents, created_at}
WINNER_PROOFS = []  # {id, user_id, month_key, image_data_url, status, payment_status, notes}
NEXT_PROOF_ID = 1
NEXT_DONATION_ID = 1

JACKPOT_CARRY = 0.0

CHARITIES = [
    {
        "id": 1,
        "name": "Junior Golf Foundation",
        "active": True,
        "description": "Supporting youth access to sports and mentoring programs nationwide.",
        "featured": True,
        "image_url": "https://images.unsplash.com/photo-1559027615-cd4628902a4b?w=800&q=80",
        "events": [{"title": "Spring Golf Day", "date": "2026-05-15"}],
    },
    {
        "id": 2,
        "name": "Cancer Care Trust",
        "active": True,
        "description": "Funding treatment support and family services.",
        "featured": True,
        "image_url": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80",
        "events": [{"title": "Charity Walk", "date": "2026-06-01"}],
    },
    {
        "id": 3,
        "name": "Education for All",
        "active": True,
        "description": "Scholarships and digital learning infrastructure.",
        "featured": False,
        "image_url": "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80",
        "events": [{"title": "Back to School Drive", "date": "2026-08-20"}],
    },
]
NEXT_CHARITY_ID = 4

LATEST_DRAW = None
SIMULATION_DRAW = None
DRAW_HISTORY = []

EMAIL_LOG = []  # {to, subject, body, created_at}
