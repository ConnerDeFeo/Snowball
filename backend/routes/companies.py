from fastapi import APIRouter

from utils.dynamo import companies_table

router = APIRouter()


# Companies the user has opened, most recently graded first.
@router.get("/companies")
def list_companies():
    items = companies_table.scan_all()
    items.sort(key=lambda item: item.get("last_graded_at", ""), reverse=True)
    return [{"ticker": item["tckr"]} for item in items]


# Which filing years are loaded, and whether nothing exists before the oldest of them.
@router.get("/companies/{tckr}/coverage")
def coverage(tckr: str):
    item = companies_table.get(tckr) or {}
    return {
        "years_loaded": sorted(int(y) for y in item.get("years_loaded", [])),
        "no_earlier": bool(item.get("no_earlier", False)),
    }
