# Reads a category's partition (META + questions) and shapes it
# into nested dicts. Queried fresh every call (no caching) so an edit is
# picked up on the very next run, without a redeploy.
from fastapi import HTTPException

from checklist.keys import META_SK
from constants.years import DEFAULT_YEARS_BACK
from utils.dynamo import checklist_table


def _shape(category_id: str, items: list[dict]) -> dict | None:
    meta = next((i for i in items if i["sk"] == META_SK), None)
    if meta is None:
        return None
    questions = [
        {"id": q["sk"].removeprefix("Q#"), "text": q["text"], "form": q["form"], "section": q["section"],
         "order": int(q["order"]), "latest_only": q["latest_only"], "version": q["version"],
         "years_back": int(q.get("years_back", DEFAULT_YEARS_BACK))}
        for q in items if q["sk"].startswith("Q#")
    ]
    questions.sort(key=lambda q: (q["order"], q["id"]))
    return {"id": category_id, "name": meta["name"], "order": int(meta["order"]), "questions": questions}


def get_category(category_id: str) -> dict:
    shaped = _shape(category_id, checklist_table.query_category(category_id))
    if shaped is None:
        raise HTTPException(status_code=404, detail=f"category {category_id} not found")
    return shaped


def get_all() -> list[dict]:
    grouped: dict[str, list[dict]] = {}
    for item in checklist_table.scan_all():
        grouped.setdefault(item["category_id"], []).append(item)
    shaped = (_shape(cid, items) for cid, items in grouped.items())
    return sorted((s for s in shaped if s is not None), key=lambda s: (s["order"], s["id"]))


# Narrows the loaded checklist to one category and/or one question for a run.
def select(category_id: str | None = None, question_id: str | None = None) -> list[dict]:
    categories = [get_category(category_id)] if category_id else get_all()
    if question_id:
        for c in categories:
            c["questions"] = [q for q in c["questions"] if q["id"] == question_id]
        categories = [c for c in categories if c["questions"]]
        if not categories:
            raise HTTPException(status_code=404, detail=f"question {question_id} not found")
    return categories
