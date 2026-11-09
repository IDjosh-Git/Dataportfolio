# Portfolio V14 — Admin-to-public publishing and AI answer audit

**Release date:** 9 November 2026  
**Scope:** Existing Idowu Joshua portfolio, owner studio, public pages, floating AI assistant and full-page Q&A.  
**Deployment status:** Source package built and tested; it is **not** deployed by this package.

## Database checks

Verified against the connected `DataLearning` Supabase project, `hotysnqorkqbiconjskl`:

| Public read with anonymous database role | Verified count |
| --- | ---: |
| Public profile (`portfolio_profile`) | 1 |
| Published projects (`portfolio_projects`) | 12 |
| Published videos (`portfolio_videos`) | 5 |
| Approved reviews (`project_public_reviews`) | 1 |

No new database permissions or schema changes were needed for V14. The owner-only review moderation permissions repaired in V13 remain unchanged. **These counts describe database API visibility, not confirmation that the production browser has been redeployed.**

## Root causes and fixes

| Content path | Issue found | V14 correction |
| --- | --- | --- |
| Profile introduction | Original hero text could take precedence over newer bio edits | Always apply the latest profile bio, followed by an explicit editable homepage override when saved |
| Profile links / contact | Deleted URLs were not consistently cleared from existing anchors | Clear href and mark disabled on empty values |
| Skills / industries | Clearing an entire array left old cards or counters in the DOM | Re-render valid empty arrays, clearing stale content |
| About / services | Clearing optional fields could leave older public text | Support empty values and restore correct defaults; persist intentionally empty service tags |
| Projects | Static project cards could remain visible if a request failed | Use no-store public fetch, invalidate old cards, hide the stale featured case study unless verified; keep the last previously verified live set only during transient failure |
| Publishing visibility | A previously published case study could stay accessible through bundled fallback data | Case-study page requires current published project from the public API and fails closed if unavailable/unpublished |
| YouTube | Gallery loaded only once in a long-lived tab | Add explicit refresh method and no-store fetch |
| Reviews | Public approved feed could remain stale | Revalidate on page return and owner updates; continue to read only the public approved-review view |
| Appearance/stats | Cached appearance or counters could lag owner edits | Refresh palette, site mode and quick stats with fresh API requests |
| Admin → public navigation | Generic preview link was not aligned with active editor | Route the header preview to the corresponding public section; add published-project case-study links |
| Owner save notifications | Independent editors did not coordinate public updates | Emit a safe, category-only signal **after successful verified writes**, with BroadcastChannel + storage support across local tabs |
| Cross-device freshness | Open public tabs could remain stale without navigation | Revalidate published data at 75-second intervals while visible; also on focus/visibility/owner-publish |
| Owner health validation | Verification of record existence did not establish updated content correctness | Add a read-only publishing audit panel comparing authenticated owner data against anonymous public API payloads, including project/video/review fields |
| AI answers | Some model responses displayed raw Markdown symbols, tokens or escaped newlines | Shared safe formatter renders readable paragraphs, headings, lists, emphasis, tables, quotes and code; avoids `innerHTML` with model content |
| AI server | Unusual provider response payloads could contain raw JSON or content-part arrays | Normalize provider output before passing to the formatter; request plain natural-language responses |

## Owner publishing validation

1. Deploy the complete V14 source to your existing host, keeping the existing Supabase project/environment variable settings.
2. Sign in at `/owner.html`. The **Publishing integrity** panel on the overview automatically checks four visitor-readable database feeds (profile, published projects, videos, reviews). Click **Check public publishing** to refresh manually.
3. Change one profile field, **Save**, and open **View Public Website** in a fresh tab. Confirm the new value appears.
4. Publish and unpublish a test project, and verify its project card and case-study URL are respectively visible or unavailable. Do not create or delete any real client records solely for testing without permission.
5. Update a service tag or video title, save, and verify the public homepage and YouTube gallery.
6. Approve a submitted review and confirm the public approved-review view updates. Pending reviews must remain private.
7. Ask the floating assistant a question requiring a list and a technical question requiring a table or code. Confirm no raw `**`, `###`, JSON wrappers or model reasoning tags appear.
8. On mobile, check the public site and owner studio navigation. The owner publishing audit reports Data API equality, **not** whether a CDN or older deployed JS bundle has already been replaced.

## Validation and outstanding limitations

- `npm run build`: **PASS**, including every existing V13 regression suite and eight V14 regressions.
- Chromium isolated formatting assertions at **1440×900** and **390×844**: **PASS** for headings, bold text, lists, tables and HTML escaping.
- Connected Supabase anonymous-role read-only SQL check: **PASS** on four public feeds (counts above).
- Full page browser navigation and pixel-based end-to-end tests: **NOT VERIFIED**. Chromium is blocked by the execution environment from navigating local `http://` and `file://` pages.
- Production site deployment, signed-in actual owner edit → browser update, cross-device CDN caching, and external AI model responses: **require post-deployment verification**. The code is designed to support them but they have not been observed on the live website.

## Security and operational notes

- No service role keys or passwords are embedded. Browser API reads use the existing Supabase publishable key with existing RLS constraints.
- Public feed uses current published project flags, current video flags and approved visitor-review view, not owner JWT or raw pending reviews.
- Cross-tab messages include only an editor content category and timestamp; they do not transmit profile, messages or credentials.
- Owner audit is read-only; it does not change database records. It checks actual anonymous REST payloads independently of owner-authenticated SDK reads.
- The V14 publication controller reacts to owner events in tabs on the same browser; other browsers poll while visible. Delays or failures remain possible during outages, blocked network requests or a stale deployment.
