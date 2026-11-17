# Durable portfolio AI processing

The signed-in owner can queue reviewed sources from Studio. The server processes one document section per invocation, stores progress in `portfolio_ai_jobs`, and retries transient failures with backoff. Returning to the same project and selecting **Load saved background job** restores its current status. **Add results to editable draft** preserves existing manual fields and requires explicit review and saving. Nothing is published by the worker.

## Deployment components

- Run `background-ai-schema.sql` through the database migration connector. It creates owner-only RLS, column-level grants, validation/quota triggers and leased claims. Anonymous and other authenticated accounts cannot read jobs. Owners cannot write worker state or obtain worker credentials.
- Deploy `supabase/functions/portfolio-ai-runner/index.ts` as `portfolio-ai-runner`. Its own constant-time credential check authenticates requests; Supabase gateway JWT verification is disabled only for this custom-authenticated function.
- Generate a random credential with at least 40 characters. Keep the same value in Supabase Vault as `portfolio_worker_key` and in Vercel's sensitive `PORTFOLIO_WORKER_SECRET` variable. Never put it in browser configuration, source files or a ZIP.
- Existing Vercel server settings are required: `GEMINI_API_KEY`, `GEMINI_MODEL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `STUDIO_OWNER_USER_ID` and `STUDIO_OWNER_EMAIL`. The runner uses Supabase's built-in service role internally; it is never exposed to the browser or Vercel worker.
- Set the private `portfolio_private.worker_settings` singleton to the confirmed deployment's HTTPS `/api/project-worker` URL. Enable it only once that deployment is built and tested.
- Schedule `select portfolio_private.invoke_ai_worker()` using the existing `pg_cron` extension, once per minute. The function sends no request when there is no queued, expired, running or cancelled work.

Example configuration (replace the URL with the confirmed project target):

```sql
insert into portfolio_private.worker_settings(singleton,callback_url,enabled)
values(true,'https://CONFIRMED-PROJECT.vercel.app/api/project-worker',true)
on conflict(singleton) do update
set callback_url=excluded.callback_url,enabled=excluded.enabled;
select cron.schedule('portfolio-ai-worker','* * * * *',
  'select portfolio_private.invoke_ai_worker()');
```

Protected staging callbacks use a project-scoped Vercel automation credential stored only in Supabase Vault as `portfolio_worker_preview_access`. The service-role configuration RPC returns it only to the authenticated server runner, which attaches `x-vercel-protection-bypass` to the callback. Deployment Protection remains enabled. Revoke this credential in Vercel and rotate its Vault copy if access must be withdrawn. It is separate from the worker's own authentication secret and is never included in client configuration or source archives.

Temporary preview share links are also supported: the runner exchanges the link for a cookie before making the authenticated POST and never follows POST redirects. They are unsuitable for permanent processing because they expire. The configured stable staging callback does not use a share link. Replace the callback with the confirmed production URL at rollout and verify another job through that URL. Do not promote an old deployment that lacks `api/project-worker.mjs` while this callback is active.

## Limits and recovery

Each job accepts 1–4 private sources, up to 15 MB each and 40 MB combined, with explicit Gemini and private-retention consent. Owners may create at most 10 jobs per day, with at most two active jobs. Jobs allow at most 128 completed section steps. Each successful section resets its attempt count; transient failures receive up to five attempts. Provider credential or daily quota failures stop for owner intervention. A 180-second lease and token comparison prevent a timed-out runner from overwriting a later attempt.

Sources and results expire 24 hours after creation. Scheduled cleanup removes their actual Storage objects before deleting the job. Cancellation stops future section claims and queues source cleanup. An already running provider request may finish, but its lease/status comparison prevents cancelled results from being committed. Background sources are separate uploads from browser-resume sources, so clearing one workflow cannot delete another workflow's files.

## Monitoring, rollout and rollback

Check `cron.job_run_details`, Edge Function logs and job status/error/steps without dumping input documents or credentials. Never include signed file URLs or secrets in logs. Errors shown to the owner contain no download tokens.

Before production promotion, verify owner login, text autosave across reload, PDF rendering/upload/reload, unpublished preview, real Gemini generation, a job progressing with the browser closed, result recovery/application, cancellation cleanup, owner isolation, and public rendering. Automated tests alone do not complete these checks.

To pause processing, set `portfolio_private.worker_settings.enabled=false`. Queued state remains available. To roll back the site, pause processing first, preserve the job table and private bucket, and point the callback to a compatible verified worker before enabling it again. Do not drop tables or delete owner sources as a rollback shortcut.
