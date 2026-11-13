# Free AI for Idowu Joshua portfolio — deployment and operating guide

**Checked: 31 October 2026 against GroqCloud official documentation.** This supersedes the former paid OpenAI setup instructions.

## Provider and free-plan limits

This project uses **GroqCloud Free**, not the OpenAI paid API. The server pins the model to `openai/gpt-oss-20b` (the `openai/` prefix is part of Groq's hosted model ID; it is **not** a charge through OpenAI). Groq's published **Free Plan Limits** for this model when checked:

- 30 requests per minute (RPM)
- 1,000 requests per day (RPD)
- 8,000 tokens per minute (TPM)
- 200,000 tokens per day (TPD)

These are **organization-wide limits**; the first limit reached blocks additional requests. Exact limits can change or differ by account: check your own **Groq Console → Limits** page. This is an ongoing rate-limited free tier, not a one-time trial credit. Groq requires a payment method and an explicit account upgrade to enter the paid Developer tier; **keep the account on the Free tier** to avoid charges. The site does not upgrade the account, choose a paid model, or call any paid backup provider. If you manually upgrade your Groq account, the provider may bill usage under its paid terms; the code cannot prevent account-level upgrades. Do **not** upgrade without deliberately accepting that responsibility.

Official references:
- Groq free-plan rate limits: https://console.groq.com/docs/rate-limits
- Free → paid upgrade / billing terms: https://console.groq.com/docs/billing-faqs
- Supported model ID and API: https://console.groq.com/docs/models and https://console.groq.com/docs/api-reference
- Data handling: https://console.groq.com/docs/your-data
- Policies, acceptable use and legal terms: https://console.groq.com/docs/legal

Groq states that ordinary inference inputs and outputs are not retained by default, but usage metadata is collected and limited retention can happen for reliability/abuse investigations. Only submitted questions, at most six short messages of conversation history, and published portfolio information are sent to Groq. Never ask visitors for passwords or sensitive personal data in the assistant.

## Setup in Vercel (free tier only)

1. Create/sign in to a GroqCloud **Free** account at https://console.groq.com . **Do not upgrade to Developer** or link a paid plan.
2. Review your organization's current limits at https://console.groq.com/settings/limits . Create an API key in Groq Console → API Keys.
3. In the **existing** Vercel project open **Settings → Environment Variables**. Add exactly:

   | Name | Value | Scope |
   | ---- | ----- | ----- |
   | `GROQ_API_KEY` | Your actual GroqCloud Free API key | Server-side, Production (and Preview if desired) |

   Do not include `NEXT_PUBLIC_` or `VITE_` prefixes. Never paste the key into `public/`, `site/`, HTML/JS client assets, Git, documentation, or chat. Do not enter an OpenAI API key here.
4. Remove any previous `OPENAI_API_KEY` and `OPENAI_MODEL` environment variables **if they were only used for this portfolio assistant**. They are not needed or used by this implementation. Avoid deleting variables used by other integrations.
5. Redeploy the existing project with the updated source. In Vercel, production environment variables take effect on the **next deployment**, not retroactively.
6. Open `https://YOUR-DOMAIN/api/portfolio-chat` and verify `aiEnabled: true`. This indicates the key is configured, **not** that the key or quota has been verified. Send a question using the homepage assistant or Questions & Answers page and confirm a real response. Verify your Groq Console plan is **Free** and usage appears under the Free allocation.

On Netlify: set `GROQ_API_KEY` under **Site configuration → Environment variables**, redeploy, and use the existing `/.netlify/functions/portfolio-chat` integration as routed by the site.

## How the endpoint works

The public client calls only its own **`POST /api/portfolio-chat`** using `{ "message": "...", "history": [...] }`; it never contacts Groq directly. Vercel and Netlify share `lib/portfolio-chat.mjs`. The server validates an 800-character question and 12 KB request, checks the request origin, and fetches the published Supabase portfolio profile and projects. Portfolio-only claims must be grounded in those records. It sends a bounded prompt to Groq's `https://api.groq.com/openai/v1/chat/completions` using the server key, fixed free-plan model, and a bounded output-token count. The API key is never returned to browsers, included in client scripts, or logged.

- **Missing key:** returns `503/not_configured`; the homepage still answers from the curated local knowledge base, the Q&A library remains available.
- **Free quota reached:** Groq `429` returns `429/free_quota_exhausted`, optional Retry-After, and a clear message that free usage has reached its limit; **no paid API fallback**. The homepage uses its labeled knowledge-base response, the Q&A library remains available.
- **Free plan unavailable/account authentication problems:** provider `401/402/403` returns `503/free_tier_unavailable`; no paid fallback.
- **Provider timeout or outage:** clear API error; interactive portions of the website continue working.
- **Abuse protection:** best-effort 20 requests per visitor IP per 15 minutes **per serverless instance**. This is not a distributed site-wide cap; for heavy public traffic enable Vercel Firewall rate limiting. Groq's own free-tier limits are the final enforcement layer; exhausting them stops AI responses without generating charges while the account remains on Free.

The curated Q&A page retains its 60 stored answers. The assistant's existing theme, navigation, links, responsive behavior and other site features are unchanged.

## Checks

Run `npm run test:ai` for mocked server tests (including absence of an OpenAI paid fallback), and `npm run build` for JavaScript, configuration, theme, contrast, and deployment-source checks. Inspect the built `public/` and `site/` assets to ensure no `GROQ_API_KEY` appears. Real provider connectivity requires the site owner's valid key and can only be tested after they configure it. Re-check official free-plan quotas/terms before extended public use.
