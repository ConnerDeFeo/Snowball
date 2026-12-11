from document_retrieval.store_filing import filing_id, period_of, store_markdown_filing
from enums.FormType import FormType
from utils.s3 import store


# One folder per filing, so several proxies in the same year don't overwrite each other.
# proxy.txt is the raw text the review agent greps.
def store_proxy(tckr: str, filing):
    folder = FormType.PROXY.value
    store(f"filings/{tckr}/{folder}/{filing_id(filing)}/proxy.txt", (filing.text() or "").encode("utf-8"))
    store_markdown_filing(tckr, folder, filing, form=filing.form, period_of_report=period_of(filing))
