from typing import Awaitable, Callable, Optional

from langchain.agents import create_agent
from langchain_core.tools import tool

from filings.grep_filing import grep_sections
from japan import read
from tools.stream_agent import stream_agent
from utils.chat_model import DEFAULT_EFFORT, DEFAULT_MODEL, chat_model


async def run_japan_agent(
    code: str, manifest_text: str, user_text: str,
    history: Optional[list[dict]] = None,
    on_progress: Optional[Callable[[dict], Awaitable[None]]] = None,
    model: str = DEFAULT_MODEL, effort: str = DEFAULT_EFFORT,
) -> tuple[str, list[dict]]:

    # Agent reads the docstring
    @tool
    def read_section(doc_id: str, section: str) -> str:
        """Read the full text of one section of one filing. Use doc_id and the section
        name exactly as they appear in the filings list."""
        text = (read.sections(code, doc_id) or {}).get(section)
        return text if text is not None else "section not found"

    @tool
    def grep_filing_tool(doc_id: str, pattern: str) -> str:
        """Regex-search every section of one filing at once. The filing text is
        Japanese, so search with Japanese terms. Returns matches with surrounding
        context, each labeled with the section it came from."""
        found = read.sections(code, doc_id)
        return grep_sections(found, pattern) if found is not None else "filing not found"

    agent = create_agent(
        model=chat_model(model, effort),
        tools=[read_section, grep_filing_tool],
        system_prompt=(
            f"You answer questions about the filings of the Japanese company with securities code {code}.\n\n"
            f"Cached EDINET filings (id | report, then section names):\n{manifest_text}\n\n"
            "The filing text is in Japanese. Always answer in English, translating any quotes. "
            "Search with Japanese terms (for example 配当 for dividends, 自己株式 for treasury shares). "
            "Call read_section when a section name matches the question. If you don't know which "
            "section mentions something, call grep_filing_tool, then read_section on the section it "
            "points to. Cite the report, period and section you relied on. Amounts are in yen unless "
            "the text says otherwise. Say so if the filings don't answer the question. "
            "Earlier assistant turns end with a [Tools used this turn] log. That log is only a short digest "
            "of each result. You saw the full results when you wrote that answer, so quotes and figures in "
            "your earlier answers are verified. Re-call a tool only to read new material, or if the user "
            "disputes a specific claim."
        ),
    )
    return await stream_agent(agent, user_text, history, on_progress)
