import asyncio
from uuid import uuid4

from fastapi import APIRouter, HTTPException

from japan.agent import run_japan_agent
from japan.read import manifest, read_statements
from japan.store import ensure_company
from routes.review import ReviewRequest
from utils.dynamo import review_sessions_table
from utils.sse import sse_response

router = APIRouter(prefix="/japan")

NOT_FOUND = "no EDINET filings found for securities code: {}"


@router.get("/financials/{code}")
def japan_financials(code: str):
    try:
        if not ensure_company(code):
            raise HTTPException(status_code=404, detail=NOT_FOUND.format(code))
    except RuntimeError as e:  # EDINET errors, or the index not built yet
        raise HTTPException(status_code=503, detail=str(e))
    return read_statements(code)


@router.post("/review/{code}")
async def japan_review(code: str, req: ReviewRequest):
    session_id = req.session_id or str(uuid4())

    async def job(on_progress):
        if not await asyncio.to_thread(ensure_company, code):
            return {"type": "error", "detail": NOT_FOUND.format(code)}
        manifest_text, history = await asyncio.gather(
            asyncio.to_thread(manifest, code),
            asyncio.to_thread(review_sessions_table.get_history, session_id),
        )
        answer, updated_history = await run_japan_agent(
            code, manifest_text, req.user_text,
            history=history, on_progress=on_progress, model=req.model, effort=req.effort,
        )
        review_sessions_table.save_history(session_id, updated_history)
        return {"type": "result", "answer": answer, "session_id": session_id}

    return sse_response(job)
