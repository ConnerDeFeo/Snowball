# Orders filings chronologically: year first, then quarter. A 10-K has no quarter
# (None) and covers the whole fiscal year, so it sorts after Q1-Q4 of that year.
def sort_key(year: str | int, quarter: str | None) -> tuple:
    return (int(year), quarter or "Q9")
