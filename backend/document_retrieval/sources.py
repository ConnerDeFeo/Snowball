# What gets downloaded for a company, and how each kind is stored.
from document_retrieval.store_8k import store_8k
from document_retrieval.store_amendment import store_amendment
from document_retrieval.store_insider import store_insider
from document_retrieval.store_proxy import store_proxy
from document_retrieval.store_report import store_10k, store_10q
from enums.FormType import FormType, AMENDMENT_FORMS, INSIDER_FORMS

# (label used in progress counts, form(s) to list, include amendments, store function)
SOURCES = [
    # Amendments are often partial and would overwrite the original, so they're fetched separately.
    (FormType.TEN_K.value, FormType.TEN_K.value, False, store_10k),
    (FormType.TEN_Q.value, FormType.TEN_Q.value, False, store_10q),
    (FormType.PROXY.value, FormType.PROXY.value, True, store_proxy),
    (FormType.EIGHT_K.value, FormType.EIGHT_K.value, True, store_8k),
    ("Insiders", [f.value for f in INSIDER_FORMS], True, store_insider),
    ("Amendments", [f.value for f in AMENDMENT_FORMS], True, store_amendment),
]
# Groups whose progress frames name each filing's own form rather than the label.
MIXED_FORM_LABELS = ("Insiders", "Amendments")
