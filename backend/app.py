# app.py
import asyncio
from concurrent.futures import ThreadPoolExecutor
from fastapi import FastAPI
from routes.amendments import router as amendments_router
from routes.checklist import router as checklist_router
from routes.companies import router as companies_router
from routes.document_retrieval import router as document_retrieval_router
from routes.events import router as events_router
from routes.evidence import router as evidence_router
from routes.financials import router as financials_router
from routes.formulas import router as formulas_router
from routes.health import router as health_router
from routes.insiders import router as insiders_router
from routes.japan import router as japan_router
from routes.proxies import router as proxies_router
from routes.review import router as review_router
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

def create_app():
    app = FastAPI()

    app.include_router(amendments_router)
    app.include_router(checklist_router)
    app.include_router(companies_router)
    app.include_router(document_retrieval_router)
    app.include_router(events_router)
    app.include_router(evidence_router)
    app.include_router(financials_router)
    app.include_router(formulas_router)
    app.include_router(health_router)
    app.include_router(insiders_router)
    app.include_router(japan_router)
    app.include_router(proxies_router)
    app.include_router(review_router)

    # asyncio.to_thread's default executor is sized min(32, cpu_count + 4), which
    # on a small instance (e.g. 2 vCPUs) caps us at 6 — below the evidence
    # run's MAX_WORKERS=8. These threads are all I/O-wait (Anthropic/S3/Dynamo), so a
    # bigger pool doesn't compete for CPU; it just removes an artificial ceiling.
    @app.on_event("startup")
    async def _size_thread_pool():
        asyncio.get_running_loop().set_default_executor(
            ThreadPoolExecutor(max_workers=32, thread_name_prefix="blocking")
        )

    return app

app = create_app()
