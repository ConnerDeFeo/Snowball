# Picks the rows of each financial statement out of a filing. The CSV has no
# statement markers, so they're found by period type and element names. Japan
# GAAP elements are jppfs_cor, IFRS ones jpigp_cor (named ...IFRS).
PREFIXES = ("jppfs_cor", "jpigp_cor")


def _name(row: dict) -> str:
    return row["element"].removesuffix("IFRS")


# "" for a company with group accounts, else the context suffix of the parent's.
# Decided once per filing, from the balance sheet total.
def scope(rows: list[dict]) -> str:
    consolidated = any(
        r["prefix"] in PREFIXES and _name(r) == "Assets" and r["context"] in ("CurrentYearInstant", "InterimInstant")
        for r in rows
    )
    return "" if consolidated else "_NonConsolidatedMember"


def _is_custom(row: dict) -> bool:
    return "_E" in row["prefix"]  # e.g. jpcrp030000-asr_E01777-000


# The financial statement rows in these contexts, for one scope. Lines a company
# defines itself count from the first standard line on, plus any directly ahead
# of it (revenue is often one), since others appear in the front of the report.
def facts(rows: list[dict], contexts: set[str], suffix: str) -> list[dict]:
    wanted = {c + suffix: c for c in contexts}
    start = next((i for i, r in enumerate(rows) if r["context"] in wanted and r["prefix"] in PREFIXES), len(rows))
    while start and _is_custom(rows[start - 1]):
        start -= 1
    return [
        {**r, "context": wanted[r["context"]]} for r in rows[start:]
        if r["context"] in wanted and (r["prefix"] in PREFIXES or _is_custom(r))
    ]


# Up to the end of the first run of rows matching `last`.
def _through(rows: list[dict], last) -> list[dict]:
    start = next((i for i, r in enumerate(rows) if last(_name(r))), None)
    if start is None:
        return rows
    end = start
    while end < len(rows) and last(_name(rows[end])):
        end += 1
    return rows[:end]


def balance_rows(instants: list[dict]) -> list[dict]:
    return _through(instants, lambda n: n in ("LiabilitiesAndNetAssets", "LiabilitiesAndEquity"))


# (income rows, cash flow rows) from the period rows.
def split_durations(durations: list[dict]) -> tuple[list[dict], list[dict]]:
    start = next((i for i, r in enumerate(durations) if "OpeCF" in r["element"]), len(durations))
    # The cash flow statement opens with pre-tax profit, which has no suffix.
    while start and _name(durations[start - 1]).startswith(("IncomeBeforeIncomeTaxes", "ProfitLossBeforeTax")):
        start -= 1
    cash = _through(durations[start:], lambda n: n.startswith("NetIncreaseDecreaseInCashAndCashEquivalents"))

    before = durations[:start]
    has_comprehensive = any(_name(r).startswith("ComprehensiveIncome") for r in before)
    prefix = "ComprehensiveIncome" if has_comprehensive else "ProfitLoss"
    income = _through(before, lambda n: n.startswith(prefix))
    return income, cash
