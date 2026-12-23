"""Adds up the Droid credits each person on the team has used."""
from collections import defaultdict


def total_by_user(rows):
    totals = defaultdict(int)
    for row in rows:
        totals[row["user"]] += row["credits"]
    return dict(totals)


def format_report(totals):
    lines = [f"{user}: {credits:,} credits" for user, credits in sorted(totals.items())]
    return "\n".join(lines)
