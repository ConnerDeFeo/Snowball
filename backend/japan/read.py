# Reads of the cached Japanese filings.
import json

from japan.store import prefix
from utils.s3 import list_keys, retrieve_many, retrieve_or_none


# Cached filings, newest period first.
def filings(code: str) -> list[dict]:
    keys = [k for k in list_keys(prefix(code)) if k.endswith("/meta.json")]
    metas = [json.loads(body) for body in retrieve_many(keys)]
    return sorted(metas, key=lambda m: m["period_end"], reverse=True)


# One file per filing, in the order of `metas`. Every filing with a meta.json has
# its other files, since meta.json is written last.
def _load_each(code: str, metas: list[dict], name: str) -> list[dict]:
    keys = [f"{prefix(code)}{m['doc_id']}/{name}" for m in metas]
    return [json.loads(body) for body in retrieve_many(keys)]


# None if that filing isn't cached.
def sections(code: str, doc_id: str) -> dict[str, str] | None:
    body = retrieve_or_none(f"{prefix(code)}{doc_id}/sections.json")
    return json.loads(body) if body is not None else None


# The same shape as financials/read_statements.py returns for US filings.
def read_statements(code: str) -> list[dict]:
    metas = filings(code)
    return [{
        "form": m["kind"], "year": m["period_end"][:4], "quarter": None, "statements": statements,
    } for m, statements in zip(metas, _load_each(code, metas, "statements.json"))]


# The filings and their section names, for the agent's prompt.
def manifest(code: str) -> str:
    metas = filings(code)
    return "\n".join(
        f"{m['doc_id']} | {m['kind']} report, period ending {m['period_end']}, filed {m['filed'][:10]}\n"
        f"  sections: {', '.join(names)}"
        for m, names in zip(metas, _load_each(code, metas, "sections.json"))
    )
