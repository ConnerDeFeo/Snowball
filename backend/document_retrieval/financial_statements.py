import logging
import re

import pandas as pd

logger = logging.getLogger(__name__)

# Statement key -> Financials method name.
STATEMENTS = {
    "income": "income_statement",
    "balance": "balance_sheet",
    "cashflow": "cash_flow_statement",
}

# Period columns are named by their end date, e.g. "2024-09-28 (FY)"; every
# other column (concept, unit, dimension_*, ...) describes the row.
PERIOD_COLUMN = re.compile(r"^\d{4}-\d{2}-\d{2}")


def _value(v):
    if v is None or (not isinstance(v, str) and pd.isna(v)):
        return None
    try:
        return float(v)
    except (TypeError, ValueError):
        return str(v)


def _text(v) -> str | None:
    return v if isinstance(v, str) and v else None


def _shape(df: pd.DataFrame) -> dict | None:
    if df is None or df.empty:
        return None
    columns = [c for c in df.columns if PERIOD_COLUMN.match(str(c))]
    rows = []
    for _, r in df.iterrows():
        label = r.get("label")
        if not isinstance(label, str) or not label.strip():
            continue
        rows.append({
            "label": label.strip(),
            "level": int(r.get("level", 0) or 0),
            "abstract": bool(r.get("abstract", False)),
            "unit": _text(r.get("unit")),
            # concept + member identify the same line across filings.
            "concept": _text(r.get("concept")),
            "member": _text(r.get("dimension_member")),
            # A balance at a date (not an amount over the period).
            "instant": bool(r.get("point_in_time") == True),  # noqa: E712 - may be None/NaN
            "values": [_value(r[c]) for c in columns],
        })
    return {"columns": [str(c) for c in columns], "rows": rows}


# The income / balance / cash flow statements of one 10-K or 10-Q as plain
# JSON-ready dicts. A statement the filing lacks is left out; a filing with no
# XBRL data returns {}.
def build_statements(report) -> dict:
    financials = getattr(report, "financials", None)
    if financials is None:
        return {}
    result = {}
    for key, method in STATEMENTS.items():
        try:
            statement = getattr(financials, method)()
            if statement is None:
                continue
            shaped = _shape(statement.to_dataframe(view="standard", standard=False, include_unit=True, include_point_in_time=True))
        except Exception:
            logger.exception("could not build %s statement", key)
            continue
        if shaped:
            result[key] = shaped
    return result
