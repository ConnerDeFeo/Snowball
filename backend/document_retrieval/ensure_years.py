import asyncio
from typing import Awaitable, Callable, Optional

from constants.years import current_year
from document_retrieval.get_documents import get_documents
from utils.dynamo import companies_table


# Splits sorted years into runs of consecutive years, e.g. [2017, 2019, 2020] -> [[2017], [2019, 2020]].
def _runs(years: list[int]) -> list[list[int]]:
    runs: list[list[int]] = []
    for y in years:
        if runs and y == runs[-1][-1] + 1:
            runs[-1].append(y)
        else:
            runs.append([y])
    return runs


# Fetches every requested filing year that isn't loaded yet (all form types), and
# records it on the company. The current year is always re-fetched when requested,
# since new filings keep arriving; accession dedupe in get_documents makes that cheap.
# Returns False if `tckr` could not be resolved to a company.
async def ensure_years(
    tckr: str,
    years: list[int],
    on_progress: Optional[Callable[[dict], Awaitable[None]]] = None,
) -> bool:
    loaded = await asyncio.to_thread(companies_table.get_years_loaded, tckr)
    wanted = {int(y) for y in years}
    missing = sorted((wanted - set(loaded)) | (wanted & {current_year()}))

    for run in _runs(missing):
        total = 0

        async def sink(frame: dict) -> None:
            nonlocal total
            if frame["type"] == "start":
                total = frame["total"]
            if on_progress:
                await on_progress(frame)

        if not await get_documents(tckr, run[0], run[-1], on_progress=sink):
            return False
        await asyncio.to_thread(companies_table.add_years, tckr, run)
        # Loading below everything we have and finding nothing: the company has no earlier filings.
        if loaded and run[-1] < min(loaded) and total == 0:
            await asyncio.to_thread(companies_table.set_no_earlier, tckr)
    return True
