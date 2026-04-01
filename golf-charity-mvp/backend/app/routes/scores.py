from flask import Blueprint, jsonify, request

scores_bp = Blueprint("scores", __name__)

from ..store import SCORES


@scores_bp.post("")
def add_score():
    data = request.get_json(force=True)
    user_id = data["user_id"]
    score = int(data["score"])
    played_at = data["played_at"]

    if score < 1 or score > 45:
        return jsonify({"error": "Score must be between 1 and 45"}), 400

    entries = SCORES.get(user_id, [])
    entries.append({"score": score, "played_at": played_at})
    entries = sorted(entries, key=lambda x: x["played_at"], reverse=True)[:5]
    SCORES[user_id] = entries

    return jsonify({"message": "Saved", "scores": entries})


@scores_bp.get("")
def get_scores():
    user_id = request.args.get("user_id", "demo-user")
    return jsonify({"scores": SCORES.get(user_id, [])})


@scores_bp.put("/<int:index>")
def edit_score(index):
    data = request.get_json(force=True)
    user_id = data.get("user_id", "demo-user")
    score = int(data["score"])
    played_at = data["played_at"]

    if score < 1 or score > 45:
        return jsonify({"error": "Score must be between 1 and 45"}), 400

    entries = SCORES.get(user_id, [])
    if index < 0 or index >= len(entries):
        return jsonify({"error": "Score index out of range"}), 404

    entries[index] = {"score": score, "played_at": played_at}
    entries = sorted(entries, key=lambda x: x["played_at"], reverse=True)[:5]
    SCORES[user_id] = entries
    return jsonify({"message": "Updated", "scores": entries})
