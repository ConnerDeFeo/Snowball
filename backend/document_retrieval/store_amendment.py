import json

from document_retrieval.store_8k import _event_markdown, _iso
from utils.s3 import store

FOLDER = "amendments"


def _period(filing) -> str | None:
    try:
        return _iso(filing.period_of_report)
    except TypeError:  # edgartools raises when the filing index page has no dates
        return None


# Stores filings/{tckr}/amendments/{filing_date}_{accession}/doc.md and meta.json.
def store_amendment(tckr: str, filing):
    amendment_id = f"{_iso(filing.filing_date)}_{filing.accession_no}"
    base = f"filings/{tckr}/{FOLDER}/{amendment_id}"
    meta = {
        "id": amendment_id,
        "form": filing.form,
        "filing_date": _iso(filing.filing_date),
        "period_of_report": _period(filing),
    }
    store(f"{base}/doc.md", (filing.markdown() or _event_markdown(filing)).encode("utf-8"))
    store(f"{base}/meta.json", json.dumps(meta).encode("utf-8"))
