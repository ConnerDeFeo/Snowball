from datetime import datetime, timezone

DEFAULT_LOAD_YEARS = 3  # how many recent years a company's filings load by default
DEFAULT_YEARS_BACK = 5  # how far back a checklist question looks by default
MAX_YEARS_BACK = 10     # the most a checklist question may ask for
MIN_YEAR = 2000         # EDGAR full-text filings don't go meaningfully further back


def current_year() -> int:
    return datetime.now(timezone.utc).year


# Filing years covered by "the last n years", newest first.
def last_years(n: int = DEFAULT_LOAD_YEARS) -> list[int]:
    year = current_year()
    return list(range(year, year - n, -1))
