# Echoes of Genius

> Unearthing proven wisdom for tomorrow's sustainable architecture.

Ancient architectural techniques, explained with data. Automated weekly publication.

## Quick start

```bash
npm install
npm run dev            # dev server at localhost:4321
npm run generate       # generate one new article
npm run build          # production build
npm run test           # Playwright smoke tests
```

## Environment variables

```bash
# .env
OPENROUTER_API_KEY=sk-or-v1-...   # required for article generation
PUBLIC_ANALYTICS_ID=               # optional: Umami website ID
```

## Analytics setup (Umami — free & privacy-friendly)

1. Create free account at https://cloud.umami.is
2. Add a new website: `echoes-of-genius.on.bullwinkle.space`
3. Copy the website ID
4. Set it as `PUBLIC_ANALYTICS_ID` in `.env` (local) and as GitHub Actions variable `UMAMI_WEBSITE_ID`
5. View analytics at https://cloud.umami.is/dashboard

## Deploy to Coolify

1. Create new application in Coolify → "Static Site"
2. Connect GitHub repo: `bullwinkle/echoes-of-genius`
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Domain: `echoes-of-genius.on.bullwinkle.space`
6. Add environment variable: `OPENROUTER_API_KEY` (for build-time use if needed)
7. Enable auto-deploy on push

## GitHub Actions secrets/vars needed

| Name | Type | Value |
|------|------|-------|
| `OPENROUTER_API_KEY` | Secret | Your OpenRouter key |
| `UMAMI_WEBSITE_ID` | Variable | Umami website ID (after setup) |
| `COOLIFY_WEBHOOK_URL` | Variable | Optional: Coolify deploy webhook URL |
| `COOLIFY_WEBHOOK_TOKEN` | Secret | Optional: Coolify webhook token |

## Content pipeline

Articles are generated from a hardcoded topic list using:
- **OpenRouter free tier** (Gemini 2.0 Flash or Llama 4 fallback)
- **Open-Meteo API** for real climate data (free, no key)
- **Pollinations.ai** for cover images (free, no key, just URLs)

Each run picks the next unused topic, generates a 1200-1600 word article, and saves it to `src/content/articles/`.

After all 15 topics are used, the cycle resets.

## Monitoring audience

With Umami (free):
- Pageviews per day/week/month
- Unique visitors
- Top pages
- Referral sources
- Countries
- Device types
- No cookies, GDPR-friendly

Dashboard: https://cloud.umami.is/dashboard (after setup)
