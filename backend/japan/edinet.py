import json
import urllib.parse
import urllib.request

from config import Config

BASE_URL = "https://api.edinet-fsa.go.jp/api/v2"
CSV_FILE_TYPE = 5


def _get(path: str, params: dict) -> bytes:
    key = (Config.EDINET_API_KEY or "").strip()
    if not key:
        raise RuntimeError("EDINET_API_KEY is not set")
    query = urllib.parse.urlencode({**params, "Subscription-Key": key})
    with urllib.request.urlopen(f"{BASE_URL}/{path}?{query}", timeout=120) as response:
        return response.read()


# Every document submitted on one date (YYYY-MM-DD). EDINET reports errors with
# HTTP 200, so a body without results is the failure signal.
def list_day(date: str) -> list[dict]:
    body = json.loads(_get("documents.json", {"date": date, "type": 2}))
    if "results" not in body:
        raise RuntimeError(f"EDINET list for {date} failed: {body}")
    return body["results"]


# The ZIP of CSV files converted from one filing's XBRL.
def download_csv(doc_id: str) -> bytes:
    raw = _get(f"documents/{doc_id}", {"type": CSV_FILE_TYPE})
    if not raw.startswith(b"PK"):
        raise RuntimeError(f"EDINET download of {doc_id} failed: {raw[:200]!r}")
    return raw
