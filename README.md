# Prefix
Prefix helps engineers and founders estimate how much of their monthly LLM bill they could avoid. Compare multiple workloads, inspect assumptions and share a cost report without signing in.

[Watch the local demo](screens/demo.webm) · [Live calculator](https://prefix-production-62f8c549.up.railway.app)

![Editor](screens/editor.png)
![Savings report](screens/report.png)
![Mobile report](screens/mobile.png)

## Quick start
Use Node 24. Run `npm ci`, then `npm run build` and `npm start` and open http://localhost:3000. Manual estimates work without credentials. For checks run `npm run lint && npm run typecheck && npm test`.

Deploy main as a Railway Node service with npm start. Attach PostgreSQL via DATABASE_URL, set PUBLIC_URL to the HTTPS origin, and configure OPENAI_API_KEY, RESEND_KEY and FROM_EMAIL (verified sender) as server secrets. BOOK_URL optionally points to a scheduling page. TRUST_PROXY=1 is only for a single trusted proxy. Local SQLite uses DB_FILE or prefix.db. Keep database files outside public/. Never commit secrets.

## Decisions
1. Keep inference in intake so identical numbers give identical recommendations.
2. Require review because guessed token counts can dominate the result.
3. Store a report snapshot so later pricing changes cannot silently rewrite shared links.
4. Separate deferred requests from cached ones to avoid claiming unsupported stacks of discounts.
5. Support offline development with SQLite while production instances share PostgreSQL counters.
