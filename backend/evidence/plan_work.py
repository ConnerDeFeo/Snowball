from constants.years import current_year
from enums.Sections import Section, section_from_form

# Orders filings chronologically: year first, then quarter. A 10-K has no quarter
# (None) and covers the whole fiscal year, so it sorts after Q1-Q4 of that year.
def sort_key(year: str | int, quarter: str | None) -> tuple:
    return (int(year), quarter or "Q9")

# How many filing years a question reads. A latest_only question reads one filing, but
# that filing may have been filed last year, so it still looks at two calendar years.
def window_years(question: dict) -> int:
    return 2 if question["latest_only"] else question["years_back"]

# Oldest filing year the question reads.
def min_year(question: dict) -> int:
    return current_year() - window_years(question) + 1

# Every distinct section the selected questions point at, so a run fetches each
# one from S3 once instead of once per question.
def locations(categories: list[dict]) -> list[Section]:
    return list({
        section_from_form(q["form"], q["section"])
        for c in categories for q in c["questions"]
    })

# Pairs each question with the fetched blocks it targets (same form + section).
# A question only gets filings inside its window; `latest_only` narrows that to the most recent one.
def plan(categories: list[dict], blocks: list[dict]) -> list[dict]:
    by_target: dict[tuple, list[dict]] = {}
    for block in blocks:
        by_target.setdefault((block["form"], block["section"]), []).append(block)

    work = []
    for c in categories:
        for q in c["questions"]:
            matches = [b for b in by_target.get((q["form"], q["section"]), []) if int(b["year"]) >= min_year(q)]
            if q["latest_only"] and matches:
                matches = [max(matches, key=lambda b: sort_key(b["year"], b.get("quarter")))]
            work += [{"question": q, "block": b} for b in matches]
    return work
