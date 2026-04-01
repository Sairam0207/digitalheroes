import random
from collections import Counter


def generate_draw_numbers():
    return sorted(random.sample(range(1, 46), 5))


def generate_algorithmic_numbers(scores_dict):
    """Weighted toward least frequent user scores (PRD: algorithmic option)."""
    freq = Counter()
    for _uid, entries in scores_dict.items():
        for entry in entries:
            freq[entry["score"]] += 1
    weights = []
    for n in range(1, 46):
        c = freq.get(n, 0)
        w = 1.0 / (c + 1)
        weights.append(w)
    picks = random.choices(range(1, 46), weights=weights, k=5)
    return sorted(set(picks)) if len(set(picks)) == 5 else generate_draw_numbers()


def count_matches(user_numbers, draw_numbers):
    return len(set(user_numbers).intersection(set(draw_numbers)))
