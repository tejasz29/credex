# December 26 production verification

Railway revision 0ff109a passed all three mobile targets on each run. Lighthouse 13.9.1 used the same URLs and settings as the baseline below. All six runs reported zero cumulative layout shift and no run warnings.

| Page | Performance | Accessibility | Best practices |
|---|---|---|---|
| Editor | 99 / 100 / 99 | 100 / 100 / 100 | 100 / 100 / 100 |
| Report | 98 / 99 / 100 | 100 / 100 / 100 | 100 / 100 / 100 |

# Mobile audit · December 25, 2026

Lighthouse 13.9.1, default mobile simulation in headless Chromium. Three independent navigations per deployed URL. No credentials or paid integrations used. Targets are 85 performance, 90 accessibility and 90 best practices.

| Page | Performance | Accessibility | Best practices | Layout shift |
|---|---|---|---|---|
| [Deployed editor](https://prefix-production-62f8c549.up.railway.app/) | 96, 98, 99 | 100, 100, 100 | 100, 100, 100 | 0 |
| [Deployed synthetic report](https://prefix-production-62f8c549.up.railway.app/r/47337a02-1bcc-4862-9e05-ff4fcebde8d6) | 81, 81, 79 | 100, 100, 100 | 100, 100, 100 | 0.343 |
| Local editor after fix | 100 | 100 | 100 | 0 |
| Local report after fix | 100 | 100 | 100 | 0 |

## Diagnosis and release gate
The live report failed the performance target on all three runs. Lighthouse identified footer#method as the shifted node. While the browser waited for the catalog and report JSON, it rendered the methodology at the top. The branch now reserves one viewport while main is empty and preloads the catalog.

Repeat the three deployed runs on each page after the storage migration and release. Local figures are diagnostic only. Use a public synthetic report with 40,000 monthly requests, 8,000 input tokens, 400 output tokens, 60% repeated prefix and 20% delayable traffic.

~~~sh
npx lighthouse@13.9.1 "$URL" --only-categories=performance,accessibility,best-practices --output=json --output-path=mobile.json
~~~
