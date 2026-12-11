# Builds one filing's statements in the same {columns, rows} shape as the US
# side (document_retrieval/financial_statements.py).
from datetime import date, timedelta

from japan.labels import label
from japan.statement_rows import balance_rows, facts, scope, split_durations


def _number(value: str) -> float | None:
    try:
        return float(value)
    except ValueError:
        return None  # "－" marks an empty cell


def _dei(rows: list[dict], element: str) -> str:
    return next((r["value"] for r in rows if r["prefix"] == "jpdei_cor" and r["element"] == element), "")


# periods is [(context, column name)], newest first.
def _statement(rows: list[dict], periods: list[tuple[str, str]], instant: bool) -> dict | None:
    lines: dict[str, dict] = {}
    for r in rows:
        line = lines.setdefault(r["element"], {"unit": r["unit"], "label_ja": r["label_ja"], "values": {}})
        line["values"][r["context"]] = _number(r["value"])
    if not lines:
        return None
    return {
        "columns": [column for _, column in periods],
        "rows": [{
            "label": label(element), "label_ja": line["label_ja"], "level": 0, "abstract": False,
            "unit": line["unit"] if line["unit"].startswith("JPY") else None,
            "concept": element, "member": None, "instant": instant,
            "values": [line["values"].get(context) for context, _ in periods],
        } for element, line in lines.items()],
    }


def build_statements(rows: list[dict]) -> dict:
    end = _dei(rows, "CurrentPeriodEndDateDEI")
    prior_end = _dei(rows, "ComparativePeriodEndDateDEI")
    if _dei(rows, "TypeOfCurrentPeriodDEI") == "HY":
        # A half-year balance sheet is compared with the last year end, not last year's half.
        start = date.fromisoformat(_dei(rows, "CurrentFiscalYearStartDateDEI"))
        instants = [("InterimInstant", end), ("Prior1YearInstant", str(start - timedelta(days=1)))]
        durations = [("InterimDuration", f"{end} (H1)"), ("Prior1InterimDuration", f"{prior_end} (H1)")]
    else:
        instants = [("CurrentYearInstant", end), ("Prior1YearInstant", prior_end)]
        durations = [("CurrentYearDuration", f"{end} (FY)"), ("Prior1YearDuration", f"{prior_end} (FY)")]

    suffix = scope(rows)
    balance = balance_rows(facts(rows, {c for c, _ in instants}, suffix))
    income, cash = split_durations(facts(rows, {c for c, _ in durations}, suffix))
    built = {
        "income": _statement(income, durations, False),
        "balance": _statement(balance, instants, True),
        "cashflow": _statement(cash, durations, False),
    }
    return {key: statement for key, statement in built.items() if statement}
