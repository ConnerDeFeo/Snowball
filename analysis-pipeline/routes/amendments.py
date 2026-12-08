from fastapi import APIRouter, HTTPException

from document_retrieval.store_amendment import FOLDER
from events.read_events import list_metas, read_file

router = APIRouter()


# Metadata for every cached 10-K/A and 10-Q/A filed in the year range (newest first).
@router.get("/amendments/{tckr}")
def list_amendments_route(tckr: str, start_year: int, end_year: int):
    return list_metas(tckr, FOLDER, start_year, end_year)


# Markdown body of one amendment.
@router.get("/amendments/{tckr}/{filing_id}")
def get_amendment_route(tckr: str, filing_id: str):
    markdown = read_file(tckr, FOLDER, filing_id, "doc.md")
    if markdown is None:
        raise HTTPException(status_code=404, detail="Amendment not found")
    return {"markdown": markdown}
