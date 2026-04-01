from flask import Blueprint, jsonify, request

from ..store import DRAW_HISTORY, JACKPOT_CARRY, LATEST_DRAW, SCORES, SIMULATION_DRAW
from ..utils.draw_engine import generate_algorithmic_numbers, generate_draw_numbers

draws_bp = Blueprint("draws", __name__)


def _winner_stats(numbers, pool_split):
    users = []
    for user_id, entries in SCORES.items():
        user_numbers = [entry["score"] for entry in entries][:5]
        match_count = len(set(numbers).intersection(set(user_numbers)))
        if match_count >= 3:
            users.append({"user_id": user_id, "match_count": match_count})

    split_map = {
        5: pool_split["5_match"],
        4: pool_split["4_match"],
        3: pool_split["3_match"],
    }
    winners_by_tier = {}
    for tier in (3, 4, 5):
        tier_users = [u for u in users if u["match_count"] == tier]
        winners_by_tier[tier] = {
            "count": len(tier_users),
            "users": tier_users,
            "split_each": (split_map[tier] / len(tier_users)) if tier_users else 0,
        }
    return winners_by_tier


@draws_bp.post("/run")
def run_draw():
    return simulate_draw()


@draws_bp.post("/simulate")
def simulate_draw():
    global SIMULATION_DRAW
    data = request.get_json(force=True)
    mode = data.get("mode", "random")
    base_pool = float(data.get("pool_amount", 10000))
    carry_in = float(JACKPOT_CARRY)

    pool_split = {
        "5_match": base_pool * 0.40 + carry_in,
        "4_match": base_pool * 0.35,
        "3_match": base_pool * 0.25,
    }

    if mode == "algorithmic":
        numbers = generate_algorithmic_numbers(SCORES)
    else:
        numbers = generate_draw_numbers()

    winners = _winner_stats(numbers, pool_split)

    SIMULATION_DRAW = {
        "month_key": data.get("month_key", "2026-04"),
        "mode": mode,
        "state": "simulation",
        "numbers": numbers,
        "winner_stats": winners,
        "pool_split": pool_split,
        "jackpot_carry_in": carry_in,
        "base_pool": base_pool,
    }
    return jsonify(SIMULATION_DRAW)


@draws_bp.post("/publish")
def publish_draw():
    global LATEST_DRAW, SIMULATION_DRAW, JACKPOT_CARRY
    if not SIMULATION_DRAW:
        return jsonify({"error": "Run simulation before publish"}), 400

    published = {**SIMULATION_DRAW, "state": "published"}
    tier5_count = published["winner_stats"][5]["count"]
    if tier5_count == 0:
        JACKPOT_CARRY = float(published["pool_split"]["5_match"])
    else:
        JACKPOT_CARRY = 0.0

    LATEST_DRAW = published
    DRAW_HISTORY.append(LATEST_DRAW)
    SIMULATION_DRAW = None
    return jsonify(LATEST_DRAW)


@draws_bp.get("/latest")
def latest_draw():
    if not LATEST_DRAW:
        return jsonify({"message": "No draw yet"}), 404
    return jsonify(LATEST_DRAW)


@draws_bp.get("/current")
def current_draw():
    if SIMULATION_DRAW:
        return jsonify(SIMULATION_DRAW)
    if LATEST_DRAW:
        return jsonify(LATEST_DRAW)
    return jsonify({"message": "No draw yet"}), 404


@draws_bp.get("/jackpot")
def jackpot_status():
    return jsonify({"jackpot_carry": JACKPOT_CARRY})


@draws_bp.get("/summary")
def draw_summary():
    user_id = request.args.get("user_id", "demo-user")
    total_draws = len(DRAW_HISTORY)
    user_wins = []
    total_won = 0.0
    for draw in DRAW_HISTORY:
        for tier in (3, 4, 5):
            for winner in draw["winner_stats"][tier]["users"]:
                if winner["user_id"] == user_id:
                    amt = draw["winner_stats"][tier]["split_each"]
                    user_wins.append(
                        {
                            "month_key": draw["month_key"],
                            "match_count": winner["match_count"],
                            "amount": amt,
                            "payment_status": "pending",
                        }
                    )
                    total_won += amt

    return jsonify(
        {
            "draws_entered": total_draws,
            "upcoming_draw": "End of month",
            "wins_count": len(user_wins),
            "wins": user_wins,
            "total_won": round(total_won, 2),
            "payment_status": "pending" if user_wins else "n/a",
        }
    )
