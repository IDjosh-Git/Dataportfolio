# Cloudflare R2 migration — staged, not activated

The current Cloudflare account returns error 10042 (enable R2 through dashboard). Billing read/write scopes are absent. Complete R2 activation at https://dash.cloudflare.com/?to=/:account/r2/overview. R2 Standard includes a free monthly allowance but usage beyond it is billable. Do not use Infrequent Access. No billing changes are performed by this branch.

## Storage isolation
Create Standard buckets portfolio-media and portfolio-ai-private. Keep both private during migration. Published media keys begin published/; private AI source keys begin sources/<owner UUID>/<job UUID>/ and must never be exposed by a public domain. Configure a production public media delivery path only after published inventory verification (prefer custom domain; r2.dev is development only). Keep metadata and authentication in Supabase. Keep all existing storage objects unchanged.

## First migration
The existing read-only database inventory lists 50 published gallery and cover images, 12,009,596 bytes. Revalidate the publication status and inventory immediately before transfer. Run node scripts/r2-migrate-public.mjs (dry run). Once access is restored, use a scoped R2 Object Read & Write credential in a secure terminal environment (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, R2_ACCOUNT_ID), with AWS CLI v2, and run node scripts/r2-migrate-public.mjs --execute. Never paste secrets into chat or commit them. The migration halts on HTTP 402, validates type/size, conditionally creates new objects, and checks destination metadata. Review the report and verify byte checksums by reading destination objects before any cutover. Other public profile/certificate/report files and private AI inputs need their own approved inventory and migration. No automatic retries or source deletes.

## Application integration gates
1. Verify live R2 bucket access, private isolation, public delivery domain and CORS. 
2. Integrate the owner upload/delete flows in owner.html with server-authorized direct-to-R2 presigned PUT URLs (Vercel body limit precludes proxying 20 MB reports). Validate owner using Supabase /auth/v1/user and confirmed owner ID/email, use short-lived credentials scoped to method/key/content type, validate actual uploaded size/type and publish only after verification. No S3 secrets in browsers. Keep unpublished drafts private.
3. Integrate publicStorageUrl/readURL throughout public pages, branding, case studies, reports and portfolio-responsive-media; maintain a verified per-object provider map rather than rewriting all legacy keys. Test image optimization against the new domain. Use long-lived caching only for immutable versioned media.
4. Migrate private uploads, owner-project-draft.js, project-draft and project-worker signed downloads and cleanup to R2 private storage. Require verified owner, short-lived signed GET and private no-store; preserve existing jobs and signed Supabase paths until drained.
5. Exercise real public and private upload/read/delete with non-sensitive test objects, authorization, large files, failed uploads, browser flows, and rollback. Then merge a verified release to main and deploy directly to production; r2-validation is excluded from Vercel.
 
This commit is preparation only. It deliberately does not replace any existing runtime URL or change existing storage credentials. The current Supabase HTTP 402 restriction also blocks copying old files and may prevent owner authentication until reset.
