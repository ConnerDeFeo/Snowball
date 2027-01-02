from fastapi import APIRouter

from utils.dynamo import companies_table

router = APIRouter()


# Which filing years are loaded, and whether nothing exists before the oldest of them.
@router.get("/companies/{tckr}/coverage")
def coverage(tckr: str):
    item = companies_table.get(tckr) or {}
    return {
        "years_loaded": sorted(int(y) for y in item.get("years_loaded", [])),
        "no_earlier": bool(item.get("no_earlier", False)),
    }
