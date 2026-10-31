# Idowu Joshua Portfolio — Content, Functionality and Accessibility Audit

**Date:** 31 October 2026  
**Scope:** Existing static HTML/CSS/JavaScript project, Vercel-compatible API routes, public Supabase content, and five theme palettes. This is an edited source release, **not** a live production deployment.

## Source-of-truth findings

- Vercel project `dataportfolio`, production hostname `idjoshportfolio.vercel.app`, was READY and pointed to the navigation-fix Git revision (`31fc5661e34068b5e1f4b12be9b88b961322f6a3`) when inspected. Source was taken from that latest portfolio ZIP and edited in place.
- Supabase `portfolio_profile` identifies Idowu Joshua as a Data Analyst / Power BI Developer, with listed experience starting in 2025, DataDNA Analysis Certificate, and Bachelor of Social Work. Experience years were not extrapolated. Project count was 12 published, with five published videos.
- Published project storage paths for cover images and reports were checked against Supabase storage metadata; existence was confirmed for referenced paths. **External Power BI, Drive, social and YouTube URLs were not HTTP-verified** (network navigation unavailable).
- Public project records show no project-attached ratings or client reviews; one separately approved review record exists, but independently verifiable origin was not established. All public review/rating components are therefore hidden in this release, without deletion from the admin/database.
- TMDL was not listed in published profile skills or published project records; removed from the static homepage skills label. No new abilities were inferred.
- Some project summaries described "real-time" or "live" operation; no refresh verification exists, so those words are qualified/removed in presentation. Project factual content is preserved and visible for review.

## Implemented corrections

1. **First screen:** concise identification, actionable View Projects and Contact Me links, shorter introduction, a complementary rather than repetitive profile card, responsive two-action layout.
2. **Page flow:** selected projects before services, less repeated about, profile, value propositions and decorative sections; underlying data and existing routes remain in the project. Scripts, themes and admin interface preserved.
3. **Project feed:** loading timeout, clear error and **Retry loading** action, meaningful saved-card fallback; search/filter/reset controls retained; onerror image fallbacks prevent broken visual placeholders.
4. **Case studies:** structured factual context/objective/role/data/tools/approach/results/limits based on published project fields, frank 'not separately documented' notes instead of invented claims, safe external links, failed-image handling, fetch timeout. Unverifiable testimonial/rating UI disabled.
5. **Videos:** improved failure fallback; direct YouTube channel link remains when list unavailable.
6. **Contact:** bounded capability and submission requests; useful error message and mailto fallback. This **does not verify a real email deliverability**.
7. **Accessibility and performance:** removed blocking decorative splash, improved heading/CTA fit, 46px+ mobile action targets, existing keyboard menu focus behavior retained, responsive overflow checks and reduced-motion support.
8. **Metadata:** descriptive page canonical/social image tags, accurate sitemap/robots, new 1200x630 social card asset, dynamic case-study canonical.
9. **Protection of identity:** unchanged five site-wide palettes and separate light/dark display control; no generated client names, credentials, performance improvements or numerical claims.

## Files touched

- `public/index.html`, `public/case-study.html`, `public/questions.html`
- `public/case-study.js`, `public/contact.js`, `public/youtube-gallery.js`, `public/portfolio-intro.js`
- `public/portfolio-audit-2026.css` (new), `public/assets/portfolio-social-card.png` (new)
- `public/robots.txt`, `public/sitemap.xml`
- `scripts/check-theme.mjs`, `scripts/test-site-audit.mjs` (new), `package.json`
- `site/` receives matching output via the original build synchronization.

## Verification performed

- `npm run build`: PASS, including syntax, configuration, navigation regression tests (8), 5 palettes × 2 modes theme checks, contrast checks (70), AI endpoint tests (15), and new audit checks (7).
- Static HTML link/asset scan: 5 HTML entry pages, 27 local routes, 47 anchors, and 180 local resource references; no missing local targets in that scan.
- Browser in-memory smoke: 12 viewport/palette/mode layouts (five palettes in two modes at 390px, plus agency at 768px/1440px), no horizontal overflow in tested layouts, usable primary CTAs, project filter/reset, mobile menu toggle and Escape, one case-study page, and simulated project and video API failures. Responses were mocked for determinism.
- Production Vercel configuration checked using connected account: production GROQ, Supabase, Resend and Turnstile variable names exist without their secret values being read; no runtime error clusters were reported for the selected prior 24h window. This alone does not demonstrate functional success.

## Pending owner or production verification

1. **Deployment**: this ZIP is not yet live. Deploy to the existing Vercel project and test the actual production website, both modes, all palettes, and actual mobile devices.
2. **External links**: open each Power BI report, embedded preview, LinkedIn, YouTube, GitHub, Google Drive résumé, WhatsApp and contact link; reconcile private/broken embeds.
3. **Contact**: submit a real test form with Turnstile and verify the message reaches the configured mailbox; check spam, reply-to, and domain authorization.
4. **AI**: verify actual Groq free-tier inference using the server-only `GROQ_API_KEY`, including free quota exhaustion and fallback.
5. **Project trust**: review claims of real-time data, anonymization, client involvement, dates, raw project figures and whether individual datasets were synthetic, sample, or real. Current UI avoids asserting unsupported refresh/client outcomes, but project descriptions should be confirmed by owner.
6. **Review authenticity**: do not enable visible reviews/ratings until submissions can be independently verified and moderated.
7. **SEO/social**: validate social link card with public crawlers after deployment; check analytics and consent on the live site.

**Limitations:** Direct HTTP navigation to the live Vercel site was blocked by this execution environment. Browser screenshots and behavior checks used the existing source with in-memory HTML rendering and mocked backend responses. No live contact message, AI provider request or external report fetch was claimed or performed.
