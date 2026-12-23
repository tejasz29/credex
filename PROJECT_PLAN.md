# Prefix delivery plan

Target submission on December 27, 2026 by 8 PM IST, leaving 3 hours 59 minutes before the stated cutoff. Confirm the release date and Google Form against the invitation. The six log dates below assume December 22–27 inclusive.

## Evidence at the planning checkpoint

- December 22 was reported as a day off. The first GitHub commit landed on December 23 at 23:59:55 IST. The six GitHub commits so far all carry December 23 UTC dates. Work between 10 AM and 6 PM IST on each remaining day so both calendars agree. Check actual author dates after each push.
- The [Railway homepage](https://prefix-production-62f8c549.up.railway.app/) returned HTTP 200. The last observed successful build was 85237cf. Live integrations, persistence, preview cards and Lighthouse remain unverified.
- Eleven local tests, lint, type-checking and one browser smoke run passed. GitHub showed no workflow runs on the latest checked commit. The repository was private at the last visibility check.
- Work in reviewable batches. Test each change, commit meaningful changes separately, verify the remote and pause for permission to continue. Keep the scheduled task paused unless explicitly reactivated.

## December 24 • Correctness, CI and deployment

1. Reconcile the separate local and GitHub histories in a fresh checkout without overwriting remote work. Preserve the December 23 commit. Diagnose missing Actions runs and verify a real push to main starts lint, type-check and tests. Pin Node 24 and test a clean install.
2. Keep the original vanilla interface for small downloads and direct form control. Convert the editor and remaining calculator JavaScript to strict TypeScript with a production build. Update Docker, CI, README and ARCHITECTURE.md together. Explain any remaining JavaScript. Use original CSS and markup, no builders or dashboard templates.
3. Verify all six providers against official sources. Record prices, cache writes and reads, batch eligibility, model availability and dates in PRICING_SOURCES.md. Explain any provider with fewer than three distinct models. Replace provisional tiers with task-specific evidence in MODEL_TIERS.md. Flag unsupported combinations.
4. Test all workload fields, multiple lines, editing, reload, validation, clearing and recovery. Compare hand-calculated examples to engine results. Test boundary volumes, exact cache thresholds, write costs and fully delayed traffic. Compare switching with a justified routing split, then batch, cache and the fictional 20% commitment. Separate achievable savings from hypothetical committed savings. Do not present a below-tier model as meeting the requirement.
5. Confirm the Railway domain, persistent database and trusted proxy configuration. Prefer managed PostgreSQL for shared limits. Verify report survival across redeploys with synthetic data. Keep the AI endpoint disabled until budget protection passes.

Exit when CI runs, production serves the intended revision and the cost breakdown reconciles to the cent. Record remaining exceptions and the day's actual hours.

## December 25 • AI, email and privacy

1. Use only server-side credentials and a dedicated inference key. Validate model availability and live prices. Bound description bytes, total prompt including schema, output, timeout and retries. Reserve worst-case cost atomically before each call in persistent shared storage. Reject any reservation that could exceed $5 in a day. Leave headroom across midnight. Fail closed on unavailable counters, missing pricing or configuration. Test concurrency, restarts, multiple IPs, timeouts and quota exhaustion against a fake provider before enabling paid calls.
2. Test plain-English extraction for ambiguous models, shorthand volumes and multiple jobs. Mark every inference. Require review before calculation. Exercise malformed JSON, schema errors, disabled AI and timeout with manual recovery. Save real prompt revisions and failure examples in PROMPTS.md. Keep pricing and recommendations deterministic.
3. Test rate limits and length limits for both endpoints. Exercise optional company, role and spend fields, a verified sender, delivered report link, failure messaging, call consent and alert signup. Confirm private details and raw descriptions never enter public HTML, JSON, image metadata or logs. Scan tracked history and compiled assets for secrets.
4. Verify unique links in a fresh browser, dynamic savings PNG, Open Graph and X metadata. Make the over-$1,000 call offer usable and show an honest under-$50 or efficient state. Test both thresholds and a mixed workload.

Exit when live intake, fallback, email delivery and sharing are demonstrated and daily spend protection has test evidence.

## December 26 • Product review and mobile quality

1. Show monthly current and optimized spend, annual savings, per-line reasons, three eligible alternatives with real trade-offs and an accessible lever chart. Check keyboard navigation, focus, error announcements, contrast, zoom, narrow screens, large currency values and slow connections.
2. Run three mobile Lighthouse audits on the deployed homepage and a synthetic public report. Record the URL, commit, date and scores. Require Performance ≥85, Accessibility ≥90 and Best Practices ≥90. Fix failures and rerun after final changes.
3. Apply findings from real interviews. Review GTM.md and UNIT_ECONOMICS.md for consistent channels, funnel, margins and $1M ARR math (300–700 words each). Check METRICS.md (200–500 words) and LANDING_COPY.md against the final UI and required FAQ.
4. Update TESTS.md with every case and command. Refresh at least three screenshots and a viewable demo. Check the README quick start, deployment, environment variables, five decisions, links and concise product description. Verify architecture diagram, scaling, costs and latency.

## Candidate work in parallel

Arrange three real 10–15 minute conversations with LLM API payers on December 24 and finish by December 26. Ask about their last invoice, an optimization they rejected and what evidence would change their mind. Capture initials, role, stage, approximate spend, three exact quotes, surprise and product change per person. Obtain permission to publish anonymized notes. Write 150–300 words each in CUSTOMER_CONVERSATIONS.md. Never invent quotes or experience.

## December 27 • Final audit and submission

- Complete RETRO.md with five 150–400 word answers grounded in actual evidence. Cover debugging, a reversal, prompt evolution, AI tool use and a caught mistake, then five reasoned self-ratings. Confirm personal reflections with the candidate.
- Check all 13 root Markdown deliverables and .github/workflows/ci.yml against the brief. Keep six honest BUILD_LOG.md entries with the exact headings, including the day off. Count distinct remote author dates using git log --pretty=format:"%ad" --date=short | sort -u | wc -l. Require at least five.
- Make a meaningful final commit during daytime IST. Confirm green GitHub checks, current deployment, mobile scores, working links and a clean install from the public repository. Verify signed-out access after publication approval.
- Submit one response using the actual Google Form link with candidate approval. Save confirmation. Skip bonus scope until all required checks pass.
