from fastapi import APIRouter, HTTPException

from document_retrieval.store_amendment import FOLDER
from filings.read_events import list_metas, read_file

router = APIRouter()


# Metadata for every cached 10-K/A and 10-Q/A (newest first).
@router.get("/amendments/{tckr}")
def list_amendments_route(tckr: str):
    return list_metas(tckr, FOLDER)


# Markdown body of one amendment.
@router.get("/amendments/{tckr}/{filing_id}")
def get_amendment_route(tckr: str, filing_id: str):
    markdown = read_file(tckr, FOLDER, filing_id, "doc.md")
    if markdown is None:
        raise HTTPException(status_code=404, detail="Amendment not found")
    return {"markdown": markdown}
