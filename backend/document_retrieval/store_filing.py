# Helpers shared by the per-form store_* modules.
import json

from utils.s3 import store


def iso(d) -> str | None:
    return d.isoformat() if hasattr(d, "isoformat") else (str(d) if d else None)


def period_of(filing) -> str | None:
    try:
        return iso(filing.period_of_report)
    except TypeError:  # edgartools raises when the filing index page has no dates
        return None


def filing_id(filing) -> str:
    return f"{iso(filing.filing_date)}_{filing.accession_no}"


# Primary document plus every exhibit (an 8-K's press release is usually Ex. 99.1), as one markdown string.
def event_markdown(filing) -> str:
    parts = []
    for att in filing.exhibits:  # first entry is the primary document
        if att.is_binary():
            continue
        body = att.markdown() or att.text()
        if body:
            parts.append(f"## {att.document_type} — {att.description}\n\n{body}")
    return "\n\n---\n\n".join(parts)


# Stores filings/{tckr}/{folder}/{filing_date}_{accession}/{name} and meta.json.
def store_markdown_filing(tckr: str, folder: str, filing, body: str | None = None, name: str = "doc.md", **meta):
    item_id = filing_id(filing)
    base = f"filings/{tckr}/{folder}/{item_id}"
    if body is None:
        body = filing.markdown() or event_markdown(filing)
    store(f"{base}/{name}", body.encode("utf-8"))
    meta = {"id": item_id, "filing_date": iso(filing.filing_date), **meta}
    store(f"{base}/meta.json", json.dumps(meta).encode("utf-8"))
