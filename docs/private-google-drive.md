# Private Drive integration — Free Standard Tier

No Cloudflare R2, Google Cloud Scaled Tier, Google One, or paid subscription is required or authorized. Google Drive personal storage is shared across Gmail, Photos, and Drive; use the available quota, not a new paid plan. See https://developers.google.com/workspace/drive/api/guides/quotas and https://support.google.com/drive/answer/9312312.

## One-time setup (owner action)
1. Open https://console.cloud.google.com/ and create/select a project specifically for DataPortfolio. Keep Standard Tier and do not attach billing or enroll in Scaled Tier. Enable Google Drive API.
2. Configure Google Auth Platform consent for an external app with your own Google account as test user (if using testing mode). Add only https://www.googleapis.com/auth/drive.file. Create a Web application OAuth client. Set authorized JavaScript origin to https://idjoshportfolio.vercel.app. Do not copy a client secret into Studio or Git.
3. After Supabase restores owner sign-in, open Studio > Site Settings > Google Drive — private originals and backups. The owner-provided public OAuth client ID is preconfigured. Click Prepare Drive connection, then Authorize Google Drive. Select the connected portfolio owner's Google account; other accounts are rejected. The OAuth console settings still require owner verification.
4. Choose one private file (up to 50 MiB) and confirm before uploading. The file is uploaded directly from the browser to Google Drive, not through Supabase or Vercel. Drive keeps ownership and sharing; no permission changes are issued. Refresh lists up to 100 recent app-created private owned files. Google handles access when opening links. Tokens are held only in memory, cleared on sign-out and expiry, and never persisted.
5. Larger archives can be uploaded in drive.google.com directly. Existing files are not automatically imported. Studio-created files initially reside in My Drive root. Move them manually to the private archive linked in Studio; accessing existing folders directly requires separate Picker authorization. Keep them Restricted.

## Database backups
Use Supabase CLI or a trusted local PostgreSQL backup workflow after restoring access. Export only intended portfolio data and schema (not unrelated library data); full database backups containing authentication or personal data must be encrypted locally before uploading. Verify restore in an isolated local environment. Never commit database dumps, service keys, OAuth secrets, or private Drive files to GitHub. The Studio control uploads a backup you select; it does not automatically create or schedule one.

## Boundaries
No existing database, storage object, project, or permission is modified. Existing private AI source processing stays in Supabase; changing it requires separate secure worker integration and authenticated live testing. No automatic synchronization or cross-provider file migration is performed. Drive access is opt-in and needs your own OAuth configuration; connecting the ChatGPT Google Drive app is separate and may help manage backup folders but does not authorize DataPortfolio itself. Do not create API credentials in chat. Verify Google quota and storage before upload. 

## Persistent automation
For the new opt-in server-side OAuth and automated storage routing, follow [storage-automation.md](storage-automation.md). The browser-only legacy method remains available while automation is disabled.
