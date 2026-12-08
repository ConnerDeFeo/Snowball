from langchain_anthropic import ChatAnthropic

MODELS = ("claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5")
DEFAULT_MODEL = MODELS[0]
DEFAULT_EFFORT = "low"

# Auth comes from ANTHROPIC_API_KEY.
def chat_model(model: str = DEFAULT_MODEL, effort: str = DEFAULT_EFFORT) -> ChatAnthropic:
    return ChatAnthropic(model=model, max_tokens=16000, streaming=True, effort=effort)
