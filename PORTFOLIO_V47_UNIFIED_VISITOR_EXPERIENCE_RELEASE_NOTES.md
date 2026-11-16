# V47 — Unified Visitor Experience, FAQ, Video Gallery and Contact

Built from the V46 optimised release. No database migration, new permissions, AI provider change, or changes to saved portfolio content.

## What changed

1. **One conversational assistant:** Keep the floating AI panel and its message composer, clear-history action, availability indicator, portfolio-grounded answer flow and offline knowledge fallback. Remove the duplicate homepage composer and secondary FAQ-page AI form. The homepage now offers a concise launch panel and FAQ link.
2. **Focused FAQ:** Visitors see 12 selected high-value questions about the owner, published projects, services, collaboration and learning. The full original 60-question dataset, answers, and portfolio data lookup remain in the source; nothing is deleted from the knowledge base. The 12-question view retains category filters, search, expand/collapse and accessible details controls. The FAQ page links back to the main assistant and contact section.
3. **YouTube:** Keep the featured lesson, published video gallery, category filtering, search, modal player, lazy-loaded thumbnails and channel links. Remove the grid/filmstrip view toggle, hide the redundant secondary up-next queue, and present one consistent three/two/one-column responsive grid. Existing video publishing remains unchanged.
4. **Contact:** One concise two-column section with email, WhatsApp, LinkedIn, copy-email and the existing form. The redundant three-step contact guide and large email card are gone. The form retains validation, honeypot/Turnstile, status messages, Resend backend and mailto fallback. Mobile uses one column. Direct delivery cannot be verified or enabled without the deployment's real Resend configuration.
5. **Responsive hardening:** Mobile-friendly typography, fluid spacing, 44px touch targets, table overflow controls, safer input sizing and no fixed launcher over contact controls. A contact-local AI launch button works when the mobile floating launcher is intentionally hidden, and the footer launcher docking remains available.
6. **File hygiene:** Duplicate historical release notes and V45 preview screenshots removed from package root, where they were already archived or retained in the earlier rollback package. V46 remains available as rollback.

## Validation and deployment

- `npm run build` generates the CSS, assets and Netlify mirror, then runs runtime, configuration and regression checks.
- V47 automated regression suite: 114 passing tests.
- Offline rendered responsive layouts inspected at 320, 390, 430, 768, 1024, 1440 and 1920 px on homepage, Studio, FAQ and case-study pages. No horizontal overflow found in those 36 checks.
- Browser interaction checks: chat open/send/clear/close; mobile contact inline chat action; gallery with three mock published videos; 12-question FAQ search and reset.
- Offline content mocking does not verify production Supabase access, real external YouTube playback, real-device virtual-keyboard behavior, or live Resend delivery. Confirm these after deployment.

### Existing Vercel project

Use the existing **dataportfolio** project and production domain `https://idjoshportfolio.vercel.app/`; `vercel.json` serves `public/`. No production deployment was performed during creation of this package.

```bash
npm run build
npx vercel login
npx vercel link --project dataportfolio
npx vercel deploy --prod
```

Verify the existing project and team during login/link; do not create a new project or commit secrets. The existing Vercel production environment variables must remain configured. Alternatively, commit the updated source to the existing linked repository and deploy through its normal Git integration.
