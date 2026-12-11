from fastapi import APIRouter, HTTPException

from enums.FormType import FormType
from filings.read_events import list_metas, read_file

router = APIRouter()


# Metadata for every cached proxy statement (DEF 14A), newest first.
@router.get("/proxies/{tckr}")
def list_proxies_route(tckr: str):
    return list_metas(tckr, FormType.PROXY.value)


# Markdown body of one proxy statement.
@router.get("/proxies/{tckr}/{filing_id}")
def get_proxy_route(tckr: str, filing_id: str):
    markdown = read_file(tckr, FormType.PROXY.value, filing_id, "doc.md")
    if markdown is None:
        raise HTTPException(status_code=404, detail="Proxy statement not found")
    return {"markdown": markdown}
