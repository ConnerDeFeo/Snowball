from utils.s3 import retrieve_or_none

# Mirrors the key layout written by document_retrieval/store_report.py:
#   filings/{tckr}/10-K/{year}/{section}.txt
#   filings/{tckr}/10-Q/{year}/{quarter}/{section}.txt
def section_key(tckr: str, form: str, year: str, quarter: str | None, section: str) -> str:
    middle = f"{year}/{quarter}" if quarter else year
    return f"filings/{tckr}/{form}/{middle}/{section}.txt"

# Returns None if that filing/section isn't cached.
def read_section(tckr: str, form: str, year: str, quarter: str | None, section: str) -> str | None:
    body = retrieve_or_none(section_key(tckr, form, year, quarter, section))
    return body.decode("utf-8") if body is not None else None
