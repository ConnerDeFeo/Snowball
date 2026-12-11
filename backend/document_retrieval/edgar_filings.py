# Filing lookups on SEC EDGAR.
from edgar import Company, set_identity, CompanyNotFoundError

from config import Config
from document_retrieval import sec_html_debug  # noqa: F401 - installs the debug patch

# Set identity for EDGAR db
set_identity(Config.EDGAR_IDENTITY)


def find_company(tckr: str) -> Company | None:
    try:
        return Company(tckr)
    except CompanyNotFoundError:
        return None


# Filing handles (not yet downloaded) filed within [start_year, end_year].
def fetch_filings(company: Company, forms: str | list[str], start_year: int, end_year: int, amendments: bool) -> list:
    filings = company.get_filings(form=forms, amendments=amendments)
    return list(filings.filter(date=f"{start_year}-01-01:{end_year}-12-31"))
