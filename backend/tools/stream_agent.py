# Runs one agent turn, reporting tokens and tool calls as they happen. Shared by
# the US and Japan agents.
from typing import Optional

from langchain_core.messages import AIMessageChunk

from tools.tool_log import format_log, record_call, record_result
from utils.sse import ProgressFn

# System prompt text explaining the log stream_agent appends to stored answers.
TOOL_LOG_NOTE = (
    "Earlier assistant turns end with a [Tools used this turn] log. That log is only a short digest "
    "of each result. You saw the full results when you wrote that answer, so quotes and figures in "
    "your earlier answers are verified. Don't re-check, doubt or retract them just because they "
    "don't appear in the digest. Re-call a tool only to read new material, or if the user disputes a specific claim."
)


def _text_of(content) -> str:
    # Content is a str or a list of blocks; keep only the {"type": "text", "text": ...} ones (drops thinking).
    if isinstance(content, str):
        return content
    return "".join(b.get("text", "") for b in content if isinstance(b, dict) and b.get("type") == "text")


async def stream_agent(
    agent,
    user_text: str,
    history: Optional[list[dict]] = None,
    # Callable function that takes dict param and returns awaitable nothing
    on_progress: Optional[ProgressFn] = None,
) -> tuple[str, list[dict]]:
    if on_progress:
        await on_progress({"type": "start"})

    messages = (history or []) + [{"role": "user", "content": user_text}]

    # Stream node-by-node updates so we can report each tool call as it happens,
    # and collect the text of every assistant message (including text written before a tool call).
    segments: list[str] = []
    log: list[dict] = []
    async for mode, data in agent.astream({"messages": messages}, stream_mode=["updates", "messages"]):
        if mode == "messages":
            # Token-level chunks from the model; forward text to the client as it arrives.
            chunk = data[0]
            if not isinstance(chunk, AIMessageChunk):  # skip tool results
                continue
            text = _text_of(chunk.content)
            if on_progress and text and not chunk.tool_call_chunks:
                await on_progress({"type": "token", "text": text})
            continue
        for update in data.values():
            for msg in update.get("messages", []):
                tool_calls = getattr(msg, "tool_calls", None) or []
                for call in tool_calls:
                    record_call(log, call)
                    if on_progress:
                        await on_progress({"type": "progress", "tool": call["name"], "args": call.get("args", {})})
                if getattr(msg, "type", None) == "tool":
                    record_result(log, msg)
                if getattr(msg, "type", None) == "ai":
                    text = _text_of(msg.content).strip()
                    if text:
                        segments.append(text)

    final_text = "\n\n".join(segments)
    # The tool log goes only into stored history, not the answer returned to the user.
    stored_text = final_text
    if log:
        stored_text += f"\n\n[Tools used this turn (results truncated; the answer above was written from the full results):\n{format_log(log)}]"
    updated_history = messages + [{"role": "assistant", "content": stored_text}]
    return final_text, updated_history
