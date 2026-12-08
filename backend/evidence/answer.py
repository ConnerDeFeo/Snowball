import hashlib
import json
import logging
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

from evidence import evidence_cache
from utils import llm
from utils.dynamo import evidence_table

logger = logging.getLogger(__name__)

ANSWER_MODEL_ID = "claude-sonnet-5-5"
ANSWER_VERSION = "v1"  # bump to invalidate every stored answer
ANSWER_INSTRUCTIONS = """
  You answer one question about a company using only the findings given, which
  were extracted from its SEC filings. Answer directly in a few sentences of
  plain text, with no markdown or preamble. If the findings don't cover the
  question, or only cover part of it, say so rather than guessing."""

# The evidence hash makes an answer stale as soon as its evidence changes. The
# "answer#" prefix keeps these rows out of the per-question evidence queries.
def _key(question: dict, evidence: list[dict]) -> str:
    digest = hashlib.sha256(json.dumps(evidence, sort_keys=True).encode()).hexdigest()[:16]
    return "#".join([
        "answer", question["id"], evidence_cache.version_tag(question),
        ANSWER_VERSION, ANSWER_MODEL_ID, digest,
    ])

# Returns the stored answer, writing one first if asked to. None if there is
# no answer, including when generating it failed.
def _answer(tckr: str, question: dict, evidence: list[dict], generate_missing: bool) -> str | None:
    if not evidence:
        return None
    key = _key(question, evidence)
    item = evidence_table.get(tckr, key)
    if item:
        return item["answer"]
    if not generate_missing:
        return None
    try:
        prompt = f"Question: {question['text']}\n\nFindings by filing:\n{json.dumps(evidence)}"
        label = f"answer={tckr} question={question['id']}"
        answer = llm.invoke(ANSWER_INSTRUCTIONS, prompt, model=ANSWER_MODEL_ID, label=label)
        if not answer:  # e.g. a refusal; don't cache it, so the next run retries
            return None
        evidence_table.put(tckr, key, answer=answer, created_at=datetime.now(timezone.utc).isoformat())
        return answer
    except Exception:
        logger.exception("answer failed: tckr=%s question=%s", tckr, question["id"])
        return None

# Sets "answer" on every question of an assembled result (see assemble.build).
# `categories` is the checklist config, which carries each question's version.
def attach(tckr: str, categories: list[dict], built: list[dict], generate_missing: bool) -> list[dict]:
    source = {q["id"]: q for c in categories for q in c["questions"]}
    questions = [q for c in built for q in c["questions"]]
    with ThreadPoolExecutor(max_workers=8) as pool:
        answers = pool.map(lambda q: _answer(tckr, source[q["id"]], q["evidence"], generate_missing), questions)
        for q, answer in zip(questions, answers):
            q["answer"] = answer
    return built
