# EDINET can only be queried by date, so we keep our own list of filings.
import json
import logging
import time
from datetime import date, datetime, timedelta, timezone

from botocore.exceptions import ClientError

from japan.edinet import list_day
from utils.s3 import retrieve, store

logger = logging.getLogger(__name__)

KEY = "japan/index.json"
ANNUAL = "120"
SEMI_ANNUAL = "160"
SAVE_EVERY_DAYS = 30
PAUSE_SECONDS = 0.2  # between days, to go easy on EDINET during a backfill
JST = timezone(timedelta(hours=9))


def today() -> date:
    return datetime.now(JST).date()


def load() -> dict | None:
    try:
        return json.loads(retrieve(KEY))
    except ClientError as e:
        if e.response["Error"]["Code"] == "NoSuchKey":
            return None
        raise


def save(index: dict) -> None:
    store(KEY, json.dumps(index, ensure_ascii=False).encode())


def _entry(r: dict) -> dict:
    return {
        "doc_id": r["docID"], "sec_code": r["secCode"], "type": r["docTypeCode"],
        "filed": r["submitDateTime"], "name": r["filerName"],
    }


def _wanted(r: dict) -> bool:
    return bool(r.get("secCode")) and r.get("docTypeCode") in (ANNUAL, SEMI_ANNUAL) and r.get("csvFlag") == "1"


# Adds every day after synced_through, up to today. Today stays unsynced, since
# filings are still arriving. Saved as it goes, so a backfill can resume.
def sync(index: dict) -> dict:
    filings = {f["doc_id"]: f for f in index["filings"]}
    day = date.fromisoformat(index["synced_through"]) + timedelta(days=1)
    end = today()
    count = 0
    while day <= end:
        filings.update({r["docID"]: _entry(r) for r in list_day(day.isoformat()) if _wanted(r)})
        index["filings"] = list(filings.values())
        if day < end:
            index["synced_through"] = day.isoformat()
        count += 1
        if count % SAVE_EVERY_DAYS == 0:
            save(index)
            logger.info("synced through %s (%d filings)", day, len(filings))
        day += timedelta(days=1)
        time.sleep(PAUSE_SECONDS)
    save(index)
    return index


# The index, brought up to date if it is behind. The first build is too slow to
# run inside a request, so it must already exist.
def current() -> dict:
    index = load()
    if index is None:
        raise RuntimeError("Japan filing index not built yet: run `python -m japan.backfill`")
    if date.fromisoformat(index["synced_through"]) < today() - timedelta(days=1):
        index = sync(index)
    return index


# One company's filings, newest first. EDINET writes 4-character codes with a trailing 0.
def filings_for(index: dict, code: str) -> list[dict]:
    sec_code = f"{code}0" if len(code) == 4 else code
    found = [f for f in index["filings"] if f["sec_code"] == sec_code]
    return sorted(found, key=lambda f: f["filed"], reverse=True)
