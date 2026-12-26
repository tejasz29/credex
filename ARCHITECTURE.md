# Architecture
~~~
Browser → /intake → atomic budget counter → OpenAI → strict Zod parser
    ↓ editable review or manual fallback
/reports → validated lines → deterministic engine → public snapshot → /r/:id → PNG
/lead → separate private record → Resend → snapshot link
~~~

Vanilla DOM forms keep this short editing flow lightweight and avoid a runtime framework. The custom UI uses original CSS. Strict TypeScript checks the browser, calculator and server together. The build emits only client/app.ts as JavaScript for browser compatibility. Node 24 runs server TypeScript directly. Tests and ESLint configuration use plain JavaScript to work with native runners without a separate test compilation step. The server owns validation, pricing and secrets. Only a catalog and structured report data reach the browser. PostgreSQL provides atomic increments shared by replicas. SQLite is for a single process with durable disk.

Intake limits descriptions to 1,200 UTF-16 units, JSON bodies to 16 KB, responses to 1,800 tokens and requests to 12 seconds. A UTC day allows eight attempts per IP, five lead submissions per IP and 100 intake attempts globally. Reserve before calling and never refund ambiguous failures. With GPT-6 Luna at $0.10/$0.50 per million, even budgeting 50,000 input tokens per attempt yields 100 × (0.005 + 0.0009) = $0.59. Use a dedicated key, persistent counters and recheck pricing before switching models. Exhaustion or malformed output leaves manual entry available.

At 10,000 reports daily, cache immutable images at the edge, expire old IP counters, queue email with idempotent retries and pool database connections. Measure API latency and cache hits before adding replicas. Keep a separate explicit budget decision for more AI calls.

## Selecting a plan
Price a whole workload on each candidate before ranking. A 30% pilot is an illustrative ceiling for previously verified easy requests on flexible workloads, allowing the majority to stay on the existing model. Floor fractional requests and reprice both pools independently, including their first writes. Never add switching savings to routing savings. If the current model misses the quality floor and all qualifying alternatives cost more after discounts, show the upgrades separately and credit zero savings. The 4,096-token cutoff and ten-request clusters are conservative scenario assumptions, not universal provider limits.

## Phase 2 spending controls
Require a shared PostgreSQL database or a single replica using the Railway volume. The entire serialized request, including schema and instructions, is capped at 16,000 bytes. The server checks the catalog tariff, restricts output to 1,800 tokens and charges a nonrefundable 50,000 microdollar reservation against a 5,000,000 microdollar UTC daily ledger. Atomic increments reject excess traffic before sending a request. The separate 100-attempt limit also counts calls made before the ledger was introduced. With the conservative 50,000 input-token allowance and doubled list rates ($0.20 input and $1 output per million), 100 calls cost at most $1.18 under those pricing assumptions. Recheck rates on provider changes. This application cannot control other users of the same key.

On Railway, use the public HTTP edge only. The server validates [X-Real-IP](https://docs.railway.com/networking/public-networking/specs-and-limits) and falls back to the socket address on missing or invalid headers. The shared daily reservation is independent of the client address.
