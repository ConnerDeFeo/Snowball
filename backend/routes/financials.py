from fastapi import APIRouter

from financials.read_statements import read_statements

router = APIRouter()


# Reads cached financial statements for every 10-K/10-Q.
@router.get("/financials/{tckr}")
def get_financials_route(tckr: str):
    return read_statements(tckr)
