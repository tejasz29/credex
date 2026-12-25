# Prefix
Prefix helps engineers and founders estimate how much of their monthly LLM bill they could avoid. Compare multiple workloads, inspect assumptions and share a cost report without signing in.

[Watch the 17-second demo](screens/demo.webm) · [Live calculator](https://prefix-production-62f8c549.up.railway.app)

## Product walkthrough

The demo uses a synthetic support workload. Change volume to 75,000 monthly requests, select “Must stay frontier” and calculate. Compare the cost before commitment with the total after the illustrative 20% discount. The screenshots below show the default sample in this branch.

![Workload form with manual entry and optional AI intake](screens/editor.png)
![Savings report](screens/report.png)
<img src="screens/mobile.png" width="340" alt="Mobile report with model comparisons and optional email delivery">

## Quick start
Use Node 24 and npm. From the repository root, run

~~~sh
npm ci
npm start
~~~

Open http://localhost:3000. The start script builds the browser client. Manual estimates work without credentials. To reproduce the checks, run

~~~sh
npm run lint
npm run typecheck
npm run build
npm test
npx playwright install chromium --only-shell
node smoke.mjs
~~~

See [test coverage](TESTS.md), [pricing](PRICING_SOURCES.md), [model ratings](MODEL_TIERS.md) and [mobile audit results](LIGHTHOUSE.md).

Deploy the reviewed revision using the included Dockerfile. Use the mounted Railway volume for one replica or PostgreSQL via DATABASE_URL for shared storage. For other hosts, set PUBLIC_URL to the HTTPS origin. Configure OPENAI_API_KEY, RESEND_KEY and FROM_EMAIL (verified sender) as server secrets. BOOK_URL optionally points to a scheduling page. TRUST_PROXY=1 is only for a single trusted proxy. Local SQLite uses DB_FILE or prefix.db. Keep database files outside public/. Never commit secrets.

## Decisions
1. Keep inference in intake so identical numbers give identical recommendations.
2. Require review because guessed token counts can dominate the result.
3. Store a report snapshot so later pricing changes cannot silently rewrite shared links.
4. Separate deferred requests from cached ones to avoid claiming unsupported stacks of discounts.
5. Support offline development with SQLite while production instances share PostgreSQL counters.

## Phase 2 rollout
Use one Railway replica and an attached persistent volume. On Railway the app reads RAILWAY_PUBLIC_DOMAIN and RAILWAY_VOLUME_MOUNT_PATH automatically. For existing installations, back up the running container first. An unmounted database in /app is ephemeral.

1. Keep the existing release running. Stop incoming writes for the migration window and keep them paused through cutover.
2. In an authenticated shell on the **old** container, change to /app. Confirm RAILWAY_VOLUME_MOUNT_PATH points to the attached volume. The old image lacks the script. Paste the reviewed contents of ops/snapshot.mjs into a temporary file outside public, then run it with Node as an .mjs file.
3. Require the successful verification message. Run the same script with --verify-only immediately before cutover while writes remain paused. Stop if either table differs. An existing destination must be reconciled separately. Keep a Railway volume backup after the verified copy and before deploying. Check a known report after deployment before resuming writes.
4. Configure TRUST_PROXY only after verifying the trusted proxy path. Set OPENAI_API_KEY for a dedicated key, RESEND_KEY and FROM_EMAIL for a verified sender. Never put these in the browser or Git. Verify a real report link and an inbox delivery before launch.

For local integration checks use an isolated database. AI requires DATABASE_URL or a mounted volume. No live key is needed for npm test.
