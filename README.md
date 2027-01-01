# Snowball

**Snowball reads a public company’s SEC filings and lets you ask questions about them in plain English.**

Point it at a ticker. It pulls the 10-Ks, 10-Qs, proxy statements, 8-Ks, insider filings and amendments straight from SEC EDGAR, shows them in per-filing viewers (financial statements, events, insiders, proxies, amendments), and gives you a chat agent that reads the cached filing text to answer questions. You can @-mention a filing section to put it in front of the agent.

---

## What it does

- **Fetches filings from EDGAR** — 10-K, 10-Q, DEF 14A, 8-K, insider and amendment filings, split into individual filing sections and cached in S3 so the same document is never pulled twice.
- **Shows the filings** — financial statements (with custom formulas), events, insiders, proxies and amendments, each with its own viewer.
- **Answers questions about them** — a LangChain agent that can read or regex-search any cached filing section, browse 8-Ks and proxies, fetch more years on demand, and take sections you @-mention as context.

---

## Quickstart

**Prerequisites:** Docker, AWS credentials in `~/.aws` with S3/DynamoDB access in `us-east-2`, an Anthropic API key, and Node 20+ for the frontend.

```bash
# EDGAR requires an identity string on every request
mkdir -p secrets && cp secrets.example/EDGAR_IDENTITY.txt secrets/
# edit secrets/EDGAR_IDENTITY.txt with your name and email

# docker compose reads the key from .env
cp .env.example .env         # then set ANTHROPIC_API_KEY

docker compose up            # backend on :8080

cd frontend
cp .env.example .env
npm install && npm run dev   # UI on :5173, proxying /api -> :8080
```

Infrastructure (S3 bucket, DynamoDB tables, ECR repo) is defined in `terraform/` — `terraform apply` from that directory provisions it.

---

## Architecture

A React frontend and one Python backend.

```mermaid
flowchart LR
    UI["React + TypeScript<br/>Vite · Tailwind"]
    API["Backend<br/>FastAPI · LangChain"]
    EDGAR[("SEC EDGAR")]
    BR["Anthropic API<br/>Claude"]
    S3[("S3<br/>filing sections")]
    DDB[("DynamoDB<br/>documents · companies · formulas · sessions")]

    UI -->|"HTTP + SSE"| API
    API --> EDGAR
    API --> BR
    API --> S3
    API --> DDB
```

**Request path for a chat turn:** the browser opens an SSE stream to the backend, which builds context (mentioned sections, a manifest of cached filings), runs the agent, and emits a progress event per tool call before the final answer — so the UI shows what the agent is reading rather than a spinner.

---

## Engineering highlights

**Grounded Q&A over the filings.** The review route gives a LangChain agent tools to read a section, regex-search a whole filing or proxy, list and read 8-Ks, and fetch more filing years. Sections the user @-mentions are injected in full, and a manifest of what’s cached is in the system prompt, so answers come from the actual filing text.

**Streaming end to end.** Progress events originate in the Python backend and drive a reducer in React. One mechanism, no polling.

**Infrastructure as code.** Terraform defines the S3 bucket, four DynamoDB tables and the ECR repository, with remote state in S3 and lockfile-based locking. Containers are built and pushed to ECR via scripts in `scripts/`, then run on EC2 with `docker-compose.prod.yml` pinned to commit-SHA image tags.

---

## Tech stack

| Technology | Where it's used | Why |
| --- | --- | --- |
| **Python + FastAPI** | Backend | Async I/O fan-out, and where the LLM ecosystem lives |
| **LangChain + Claude** | Review agent | Agent loop with tool calling over filings |
| **edgartools** | Document retrieval | Section-level parsing of EDGAR HTML filings |
| **DynamoDB** | Documents, companies, formulas, sessions | Composite-key access patterns; no relational needs |
| **S3** | Filing section cache | Cheap, durable blob storage for re-retrieval avoidance |
| **React 19 + TypeScript** | Frontend | Typed contracts against the API surface |
| **Tailwind** | Styling | Consistency without a parallel CSS codebase |
| **Docker Compose** | Local + prod | Same backend container in both environments |
| **Terraform** | AWS infrastructure | Reproducible provisioning, remote state |

---

## Repo map

```
backend/             Python — EDGAR retrieval, filing readers, Q&A agent
frontend/            React + TypeScript + Tailwind
terraform/           S3, DynamoDB, ECR (EKS and VPC modules commented out)
scripts/             ECR login/push, endpoint smoke tests
```
