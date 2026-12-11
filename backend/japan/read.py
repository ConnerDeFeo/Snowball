# Reads of the cached Japanese filings.
import json

from botocore.exceptions import ClientError

from japan.store import prefix
from utils.s3 import list_keys, retrieve


# Cached filings, newest period first.
def filings(code: str) -> list[dict]:
    metas = [json.loads(retrieve(k)) for k in list_keys(prefix(code)) if k.endswith("/meta.json")]
    return sorted(metas, key=lambda m: m["period_end"], reverse=True)


# None if that filing isn't cached.
def _load(code: str, doc_id: str, name: str) -> dict | None:
    try:
        return json.loads(retrieve(f"{prefix(code)}{doc_id}/{name}"))
    except ClientError as e:
        if e.response["Error"]["Code"] == "NoSuchKey":
            return None
        raise


def sections(code: str, doc_id: str) -> dict[str, str] | None:
    return _load(code, doc_id, "sections.json")


# The same shape as financials/read_statements.py returns for US filings.
def read_statements(code: str) -> list[dict]:
    return [{
        "form": m["kind"], "year": m["period_end"][:4], "quarter": None,
        "statements": _load(code, m["doc_id"], "statements.json"),
    } for m in filings(code)]


# The filings and their section names, for the agent's prompt.
def manifest(code: str) -> str:
    return "\n".join(
        f"{m['doc_id']} | {m['kind']} report, period ending {m['period_end']}, filed {m['filed'][:10]}\n"
        f"  sections: {', '.join(sections(code, m['doc_id']) or {})}"
        for m in filings(code)
    )
