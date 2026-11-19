# V58.41.10 — Asset size optimization

- Resized the loader logo PNG and WebP from 1254×1254 to 320×320, appropriate for its 144×144 CSS display at 2× pixel density.
- Preserved transparency and retained both file formats for compatibility with existing build checks.
- WebP reduced from 1,013,660 bytes to 27,698 bytes; PNG reduced from 1,523,024 bytes to 134,701 bytes.
- No source code, vendor PDF runtime, or deployment workflows removed.
- `node scripts/verify-optimized-assets.mjs` passed on Node 22. Full Node 24 build and browser testing remain outstanding.
