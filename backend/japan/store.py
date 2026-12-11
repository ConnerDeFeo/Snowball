# Downloads a company's filings from EDINET the first time they're needed and
# caches them in S3 under japan/filings/{code}/{doc_id}/.
import json
import re

from japan import index
from japan.edinet import download_csv
from japan.parse_csv import parse_rows, sections
from japan.statements import build_statements
from utils.s3 import list_keys, store

ANNUAL_REPORTS = 5  # each holds two years of statements
CODE = re.compile(r"[0-9A-Z]{4,5}")


def prefix(code: str) -> str:
    return f"japan/filings/{code}/"


# The latest annual reports, plus a half-year report filed since the newest one.
def _select(filings: list[dict]) -> list[dict]:
    annual = [f for f in filings if f["type"] == index.ANNUAL][:ANNUAL_REPORTS]
    semi = next((f for f in filings if f["type"] == index.SEMI_ANNUAL), None)
    if semi and (not annual or semi["filed"] > annual[0]["filed"]):
        return [semi, *annual]
    return annual


def _save(code: str, filing: dict) -> None:
    rows = parse_rows(download_csv(filing["doc_id"]))
    period_end = next(r["value"] for r in rows if r["element"] == "CurrentPeriodEndDateDEI")
    meta = {
        "doc_id": filing["doc_id"],
        "kind": "Annual" if filing["type"] == index.ANNUAL else "Semi-annual",
        "period_end": period_end,
        "filed": filing["filed"],
    }
    folder = f"{prefix(code)}{filing['doc_id']}/"
    store(folder + "statements.json", json.dumps(build_statements(rows)).encode())
    store(folder + "sections.json", json.dumps(sections(rows), ensure_ascii=False).encode())
    store(folder + "meta.json", json.dumps(meta).encode())  # written last: marks it complete


# False if EDINET has no filings for this securities code.
def ensure_company(code: str) -> bool:
    if not CODE.fullmatch(code):
        return False
    wanted = _select(index.filings_for(index.current(), code))
    if not wanted:
        return False
    cached = set(list_keys(prefix(code)))
    for filing in wanted:
        if f"{prefix(code)}{filing['doc_id']}/meta.json" not in cached:
            _save(code, filing)
    return True
