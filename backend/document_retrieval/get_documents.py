import asyncio
import logging
from typing import Optional

from edgar.sgml.sgml_parser import SECHTMLResponseError

from document_retrieval.edgar_filings import fetch_filings, find_company
from document_retrieval.sources import MIXED_FORM_LABELS, SOURCES
from utils.dynamo import documents_table
from utils.sse import ProgressFn

logger = logging.getLogger(__name__)

# Bounded to stay comfortably under SEC EDGAR's ~10 req/s fair-access guidance
# while still overlapping the many per-filing downloads for a wide date range.
MAX_FETCH_WORKERS = 8

# SEC sometimes returns a transient "File Unavailable" page instead of the filing.
FETCH_ATTEMPTS = 3
RETRY_DELAY_SECONDS = 2


# Downloads and stores one filing in a worker thread, retrying SEC's transient error page.
async def _store_with_retry(store_fn, tckr: str, filing, form: str) -> None:
    logger.info("START  %s  %s  filed %s", form, tckr, filing.filing_date)
    for attempt in range(1, FETCH_ATTEMPTS + 1):
        try:
            await asyncio.to_thread(store_fn, tckr, filing)
            break
        except SECHTMLResponseError:
            if attempt == FETCH_ATTEMPTS:
                raise
            logger.warning(
                "[retry] %s %s %s attempt %d failed, SEC returned HTML; retrying",
                form, tckr, filing.accession_no, attempt,
            )
            await asyncio.sleep(RETRY_DELAY_SECONDS * attempt)  # 2s, then 4s
    logger.info("DONE   %s  %s  filed %s", form, tckr, filing.filing_date)


async def get_documents(
    tckr: str,
    start_year: int,
    end_year: int,
    on_progress: Optional[ProgressFn] = None,
) -> bool:
    """
    Fetch every 10-K, 10-Q, DEF 14A, 8-K, insider and amendment filing for `tckr`
    filed within [start_year, end_year] and cache them to S3.

    Layout (<year> is the year the filing was filed. 10-Q <quarter> is the fiscal
    period from XBRL DEI focus facts, falling back to the period's calendar quarter
    when XBRL is unavailable):
      filings/<tckr>/10-K/<year>/<section>.txt (+ sections.json, statements.json)
      filings/<tckr>/10-Q/<year>/Q<n>/<section>.txt (+ sections.json, statements.json)
      filings/<tckr>/DEF 14A/<filing_date>_<accession>/proxy.txt (+ doc.md, meta.json)
      filings/<tckr>/8-K/<filing_date>_<accession>/event.md (+ meta.json)
      filings/<tckr>/insiders/<filing_date>_<accession>/doc.md (+ meta.json)  (Form 4, 13D)
      filings/<tckr>/amendments/<filing_date>_<accession>/doc.md (+ meta.json)  (10-K/A, 10-Q/A)

    If `on_progress` is given, it's awaited with a "start" event before any
    downloads begin and a "progress" event after each filing completes —
    lets a caller (e.g. an SSE route) stream progress to a client.

    Returns False if `tckr` could not be resolved to a company, True otherwise.
    """
    company = await asyncio.to_thread(find_company, tckr)
    if company is None:
        return False

    # Listing is a lightweight index lookup, not a download — filing content is
    # fetched inside the worker threads below, so the slow network I/O runs in
    # parallel. Listing still blocks, so it runs in a thread too.
    counts: dict[str, int] = {}
    found = []  # (store function, filing, form)
    for label, forms, amendments, store_fn in SOURCES:
        filings = await asyncio.to_thread(fetch_filings, company, forms, start_year, end_year, amendments)
        counts[label] = len(filings)
        found += [(store_fn, f, f.form if label in MIXED_FORM_LABELS else label) for f in filings]

    total = len(found)
    logger.info("[pool] START  %s  %d filing(s) %s", tckr, total, counts)
    if on_progress:
        await on_progress({"type": "start", "total": total, "counts": counts})

    sem = asyncio.Semaphore(MAX_FETCH_WORKERS)
    completed = 0

    async def _run(store_fn, filing, form: str):
        nonlocal completed
        accession = filing.accession_no
        existing = await asyncio.to_thread(documents_table.get, accession)
        if not existing or existing.get("status") != "processed":
            await asyncio.to_thread(documents_table.put, accession, status="processing")
            async with sem:
                await _store_with_retry(store_fn, tckr, filing, form)
            await asyncio.to_thread(documents_table.put, accession, status="processed")
        if on_progress:
            completed += 1
            await on_progress({
                "type": "progress",
                "completed": completed,
                "total": total,
                "form": form,
                "filing_date": str(filing.filing_date),
            })

    await asyncio.gather(*[_run(*item) for item in found])  # re-raises first failure
    logger.info("[pool] DONE   %s  all %d filing(s) completed", tckr, total)
    return True
