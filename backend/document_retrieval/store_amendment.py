from document_retrieval.store_filing import period_of, store_markdown_filing

FOLDER = "amendments"


# 10-K/A and 10-Q/A.
def store_amendment(tckr: str, filing):
    store_markdown_filing(tckr, FOLDER, filing, form=filing.form, period_of_report=period_of(filing))
