# V58.40.2 — Five Premium Themes & Transparent Josh Loader

- Theme Studio now offers Signature Orange, Executive Blue, Emerald Professional, Royal Plum and Classic Black.
- Existing public palette IDs are retained in the CSS/bootstrap for backwards compatibility with previously published values. The five choices use existing persisted IDs (`orange`, `blue`, `mint`, `galactic`, `monochrome`), so no database migration is needed.
- A legacy selected theme remains rendered on the live public site until a new choice is explicitly applied. Legacy options are mapped to a nearest available preview in the Studio.
- Semantic light/dark colour overrides are centralized in `public/premium-five-themes.css`; Admin and public mode preferences remain separate.
- The Josh PNG is already alpha-transparent. Both its logo mount and its enclosing card have been stripped of backgrounds, borders, and box shadows. A translucent full-screen blurred overlay remains for readability.
- No production deployment was performed.
