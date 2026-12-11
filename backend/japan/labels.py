# English line names from XBRL element IDs: "CashAndDeposits" -> "Cash and deposits".
import re

# Trailing tags that say which part of a statement a line is in. When the name
# is only "Other", the tag is spelled out instead of dropped.
SUFFIXES = {
    "OpeCFInvCF": "operating cash flow", "OpeCFFinCF": "operating cash flow",
    "OpeCF": "operating cash flow", "InvCF": "investing cash flow", "FinCF": "financing cash flow",
    "IOAByGroup": "investments and other assets", "IOA": "investments and other assets",
    "NOI": "non-operating income", "NOE": "non-operating expenses",
    "SGA": "SG&A", "OCI": "other comprehensive income", "NCA": "non-current assets",
    "NCL": "non-current liabilities", "PPE": "property, plant and equipment",
    "CA": "current assets", "CL": "current liabilities", "IA": "intangible assets",
    "EI": "extraordinary income", "EL": "extraordinary loss",
}
SUFFIX = re.compile(f"({'|'.join(SUFFIXES)})$")
WORD = re.compile(r"[A-Z]+(?![a-z])|[A-Z][a-z]*|[a-z]+|\d+")


def label(element: str) -> str:
    base = element.removesuffix("IFRS")
    match = SUFFIX.search(base)
    if match:
        base = base[:match.start()]
    words = [w if w.isupper() and len(w) > 1 else w.lower() for w in WORD.findall(base)]
    text = " ".join(words)
    if match and text in ("other", "other net"):
        text = f"other {SUFFIXES[match[1]]}"
    return text[:1].upper() + text[1:]
