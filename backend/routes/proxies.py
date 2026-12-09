from fastapi import APIRouter

from proxies.read_proxies import read_proxies

router = APIRouter()


# Reads cached proxy statement (DEF 14A) data for every cached year.
@router.get("/proxies/{tckr}")
def get_proxies_route(tckr: str):
    return read_proxies(tckr)
