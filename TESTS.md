# Checks
Run npm test on Node 24 after npm ci.

- cost.test.mjs checks separate input/output rates and rejects negative volume.
- engine.test.mjs checks commitment order, no cache on fully batched traffic, cache write premiums, short prefixes and reconciliation across every task, model and quality combination. Intake cases accept valid inferred fields and reject unknown models, invalid percentages and extra contact fields.
- Run npx playwright install chromium then node smoke.mjs for the additional integration check. It starts an isolated in-memory server, verifies fallback, add/remove and reload, checks the public report and PNG, checks mobile width and verifies private email separation. It writes temporary screenshots to test-results/ and checks malformed draft recovery, provider persistence and reset.

Additional engine.test.mjs cases cover Groq's ordinary write plus nine hits, whole-request Mistral batch rounding, the 4,096-token cache boundary, below-frontier savings suppression and independent cold writes for routed requests. Run npm run build before the standalone browser check.

- catalog.test.mjs verifies task evidence against the runtime catalog, compares documented list, batch and cache prices with each model, and checks line count and token limits. Run npm test.

- providers.test.mjs uses fixtures/providers.mjs in child processes with dummy credentials and a temporary SQLite volume. It checks the strict response envelope, maximum request size, provider failure, per-IP and global concurrency limits, persistent reservations after restart, report privacy, call opt-in validation and email acknowledgement. No provider receives traffic.
- snapshot.test.mjs exercises the migration on temporary tables, verifies copied values and tests overwrite refusal. Both suites run with npm test and require permission to bind local ports for integration testing.

The browser suite also checks the call link and three alternatives for a large workload, price alerts without call solicitation for minimal traffic, and horizontal overflow at 320, 390, 768 and 1280 CSS pixels for minimal and maximum-volume workloads.

The browser suite delays a simulated intake response during a manual edit and verifies the newer request count survives. It also checks that successful intake marks inferred fields, removes individual markers when edited and waits for submission.

The catalog suite also verifies that PROMPTS.md reproduces the exact current instructions and structured schema serialized by the intake adapter.

Snapshot verification also changes a synthetic lead and counter without changing table sizes. The test checks that --verify-only rejects both changes and keeps the email out of logs.

providers.test.mjs also simulates two Railway visitors behind the same proxy, verifies independent request limits and checks the fallback for an invalid client IP header.
