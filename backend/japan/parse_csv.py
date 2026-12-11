# Reads EDINET's CSV download: a ZIP whose jpcrp file (the report itself) is
# UTF-16, tab-separated.
import csv
import io
import zipfile

TEXT_SUFFIX = "TextBlock"

csv.field_size_limit(10**8)  # text sections are far bigger than the default limit


# One dict per fact, in the filing's own order.
def parse_rows(zip_bytes: bytes) -> list[dict]:
    with zipfile.ZipFile(io.BytesIO(zip_bytes)) as archive:
        name = next(n for n in archive.namelist() if "/jpcrp" in n and n.endswith(".csv"))
        text = archive.read(name).decode("utf-16")
    reader = csv.reader(io.StringIO(text), delimiter="\t")
    next(reader)  # header
    rows = []
    for r in reader:
        prefix, _, element = r[0].partition(":")
        rows.append({
            "prefix": prefix, "element": element, "label_ja": r[1],
            "context": r[2], "unit": r[6], "value": r[8],
        })
    return rows


# {section name: text} for every text block, e.g. "DividendPolicy".
def sections(rows: list[dict]) -> dict[str, str]:
    result: dict[str, str] = {}
    for r in rows:
        if not r["element"].endswith(TEXT_SUFFIX):
            continue
        name = r["element"].removesuffix(TEXT_SUFFIX)
        if r["context"].startswith("Prior"):
            name += " (prior year)"
        if "NonConsolidated" in r["context"]:
            name += " (non-consolidated)"
        unique, n = name, 2
        while unique in result:
            unique, n = f"{name} {n}", n + 1
        result[unique] = r["value"]
    return result
