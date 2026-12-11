from document_retrieval.store_filing import event_markdown, iso, store_markdown_filing
from enums.FormType import FormType


def store_8k(tckr: str, filing):
    report = filing.obj()
    store_markdown_filing(
        tckr, FormType.EIGHT_K.value, filing, body=event_markdown(filing), name="event.md",
        date_of_report=iso(getattr(report, "date_of_report", None)),
        items=list(getattr(report, "items", None) or []),
    )
