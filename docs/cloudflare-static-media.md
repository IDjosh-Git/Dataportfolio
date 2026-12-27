# Cloudflare free static media publishing

Production static-only service: https://portfolio-media.esoterikjoshua-801.workers.dev. Four existing public repository assets were uploaded; no runtime module, R2, paid subscription, or preview URL. Existing Supabase URLs remain unchanged unless a verified exact public mapping exists. The hero uses the static service for its original image on the production hostname and retains local responsive variants and fallback.

## Publish from Portfolio Studio

Site Settings > Cloudflare public media: enter the existing public storage path, select the corresponding file, confirm public distribution and prepare the package. The browser compresses suitable images locally and downloads a hashed JSON package. No private inputs are sent to Cloudflare. It does not upload or modify database metadata automatically.

Place approved packages in cloudflare-public-media/ in a controlled local checkout. Keep the full set of public packages for every deployment; deleting one intentionally removes its mapping on the next deployment. Never put drafts or sensitive files in this directory. Public source keys refer to existing published metadata, not private files. For new project metadata, retain existing Studio workflow until a complete authenticated publishing service is configured.

Run node scripts/cloudflare-static-media.mjs for a dry run. With a narrowly scoped Cloudflare Workers Scripts Edit API token in a secure local environment (CLOUDFLARE_API_TOKEN), run node scripts/cloudflare-static-media.mjs --deploy --write-map. This deploys a complete assets-only manifest (four seed files plus explicitly approved packages), verifies each file's hash and MIME and writes public/portfolio-cloud-media.js. Review changes and validate before publishing the updated map on Vercel main. Do not paste tokens into chat or commit them. The GitHub validation workflow verifies CDN bytes without secrets. No automated billable service or paid feature is enabled.

The first 50 published legacy images are inventoried in docs/cloudflare-public-allowlist.json. They cannot be copied while Supabase returns 402. Recover original files locally or once the source restriction clears, confirm publication and generate packages for the exact keys. Preserve original objects and private AI storage. Static hosting is not an object-store API; publishing or deletion requires a new deployment. 

The bounded recovery script can create the approved legacy packages without mutating Supabase. A successful metadata HEAD is not sufficient; each GET must pass type, exact size, and signature validation. The verification workflow retains successful recovery packages temporarily as an Actions artifact rather than committing binary media to public Git history.
