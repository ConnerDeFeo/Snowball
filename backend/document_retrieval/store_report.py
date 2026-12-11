# 10-K and 10-Q: stored as one text file per section.
import json

from document_retrieval.financial_statements import build_statements
from document_retrieval.store_filing import iso, period_of
from enums.FormType import FormType
from utils.s3 import store


# <year> is the year the filing was filed.
def _base(tckr: str, form: FormType, filing) -> str:
    return f"filings/{tckr}/{form.value}/{str(filing.filing_date)[:4]}"


# "FY" or "Q1".."Q4" from the XBRL DEI focus facts, or None if the filing has no XBRL data.
def _fiscal_period(report) -> str | None:
    fin = getattr(report, "financials", None)
    xb = getattr(fin, "xb", None) if fin is not None else None
    if xb is None:
        return None
    return xb.entity_info.get("fiscal_period") or None


# Calendar quarter of the period (YYYY-MM-DD), for filings without XBRL.
def _calendar_quarter(report) -> str:
    period = period_of(report) or iso(report.filing_date)
    return f"Q{(int(period[5:7]) - 1) // 3 + 1}"


# One txt file per section, one sections.json with all of them, plus statements.json.
def _store_sectioned(report, base: str):
    texts = {}
    for key, section in report.sections.items():
        text = section.text() or ""
        texts[key] = text
        store(f"{base}/{key}.txt", text.encode("utf-8"))
    store(f"{base}/sections.json", json.dumps(texts).encode("utf-8"))
    store(f"{base}/statements.json", json.dumps(build_statements(report)).encode("utf-8"))


def store_10k(tckr: str, filing):
    _store_sectioned(filing.obj(), _base(tckr, FormType.TEN_K, filing))


def store_10q(tckr: str, filing):
    report = filing.obj()
    quarter = _fiscal_period(report) or _calendar_quarter(report)
    _store_sectioned(report, f"{_base(tckr, FormType.TEN_Q, filing)}/{quarter}")
