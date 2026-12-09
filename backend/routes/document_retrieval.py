from fastapi import APIRouter, HTTPException

from constants.years import MIN_YEAR, current_year, last_years
from document_retrieval.ensure_years import ensure_years
from utils.sse import sse_response

router = APIRouter()


# No `year`: loads the default window (the last few years), which is also how new filings are picked up.
# With `year`: loads just that filing year ("Load earlier").
@router.get("/documents/{tckr}")
async def documents(tckr: str, year: int | None = None):
    if year is not None and not MIN_YEAR <= year <= current_year():
        raise HTTPException(status_code=400, detail=f"year must be between {MIN_YEAR} and {current_year()}")
    years = [year] if year else last_years()

    async def job(on_progress):
        found = await ensure_years(tckr, years, on_progress=on_progress)
        if not found:
            return {"type": "error", "detail": f"no company found for ticker: {tckr}"}
        return {"type": "done", "ticker": tckr}

    return sse_response(job)
