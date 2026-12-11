from enums.FormType import FormType
from enums.Sections import Section, TenKSection, TenQSection
from utils.s3 import list_keys, retrieve_many


# Blocks (without their text yet) for the cached files of one form that are wanted,
# each paired with its S3 key. Keys are filings/{tckr}/10-K/{year}/{section}.txt and
# filings/{tckr}/10-Q/{year}/{quarter}/{section}.txt.
def _matching(tckr: str, form: str, sections: set[str], min_year: int) -> list[tuple[str, dict]]:
    prefix = f"filings/{tckr}/{form}/"
    found = []
    for key in list_keys(prefix):
        year, *quarter, filename = key[len(prefix):].split("/")
        section = filename.removesuffix(".txt")
        if section not in sections or int(year) < min_year:
            continue  # not a requested section, or filed before the oldest year any question reads
        block = {"form": form, "year": year, "section": section}
        if quarter:
            block["quarter"] = quarter[0]
        found.append((key, block))
    return found


def fetch_sections(tckr: str, min_year: int, locations: list[Section]) -> list[dict]:
    """Fetch the cached S3 section text for each TenKSection/TenQSection in
    `locations`, for filings filed in `min_year` or later. Missing
    sections/filings are skipped silently."""
    found = []
    for form, section_type in ((FormType.TEN_K.value, TenKSection), (FormType.TEN_Q.value, TenQSection)):
        sections = {loc.value for loc in locations if isinstance(loc, section_type)}
        if sections:
            found += _matching(tckr, form, sections, min_year)

    texts = retrieve_many([key for key, _ in found])
    return [{**block, "text": text.decode("utf-8")} for (_, block), text in zip(found, texts)]
