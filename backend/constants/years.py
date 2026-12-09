from datetime import datetime, timezone

DEFAULT_YEARS_BACK = 5  # how far back a company (and a checklist question) looks by default
MAX_YEARS_BACK = 10     # the most a checklist question may ask for
MIN_YEAR = 2000         # EDGAR full-text filings don't go meaningfully further back


def current_year() -> int:
    return datetime.now(timezone.utc).year


# Filing years covered by "the last n years", newest first.
def last_years(n: int = DEFAULT_YEARS_BACK) -> list[int]:
    year = current_year()
    return list(range(year, year - n, -1))
