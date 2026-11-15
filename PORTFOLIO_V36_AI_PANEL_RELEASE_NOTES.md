# Portfolio V36 — AI Assistant: Full-screen Mobile + Keyboard-safe Composer

Source baseline: **Portfolio V35**. No changes were made to portfolio records, admin editing, auth, the chat API contract, deployment credentials, other pages' content, or project links. No database migration or new dependency.

## Changes

1. **Full-screen, immobile mobile shell:** At widths at or below 760px the assistant fills the visible viewport edge-to-edge. The outer frame has no border, corner radius, shadow, or gap. The page underneath is locked while the assistant is open and restored on close. The panel opens without automatically summoning the mobile keyboard.
2. **Keyboard-safe input:** The chat uses `window.visualViewport` height and offset so the header and input stay in the visible viewport as a virtual keyboard opens. The text input stays at 16px to prevent iOS focus zoom. The composer, header and privacy note do not vertically scroll; only the conversation log does.
3. **Questions inside conversation scroll:** The suggestion chips live inside the scrollable message region, rather than taking a separate fixed footer strip. Clear conversation restores the suggestions. Horizontal suggestion swipe remains supported.
4. **Taller window and tablet view:** Desktop chat is up to 510px wide × 790px tall; tablet chat up to 600px wide × 820px tall, limited to fit the current viewport. Existing theme backgrounds, font families and controls are retained.
5. **Service status dot:** Replaced the visible “Free AI assistant” tagline in the floating chat header with an accessible status indicator. Green means AI was reported configured by the status endpoint or an AI request succeeded; grey means unavailable or still checking. A failed request turns it grey; human-readable state remains available to assistive technology and in its title tooltip. The fallback portfolio guide remains usable.
6. **Accessibility:** Escape closes the panel. Mobile Tab/Shift+Tab stays inside the full-screen dialog. Input, clear/send and close controls retain visible focus. Existing reduced-motion styles are respected.

## Build, deployment and limitations

- From the project root: `npm run build` regenerates `public/*.css`, fingerprints script/style references and refreshes the deployable `site/` mirror.
- The source of truth for the new panel CSS is `styles/shared/portfolio-v36-ai-panel.css` (listed last in `styles/manifest.json`). The chat behavior is `public/portfolio-chat.js`.
- Build and **65 automated tests passed**.
- Browser-rendered checks passed at **1440×900, 900×1024, 390×844 and 320×568** with a mocked AI endpoint, including active/inactive dot, dialog sizing, response scrolling, keyboard-focus behavior, closing/restoring scroll position and simulated keyboard viewport shrink. At 390px, a simulated viewport reduction to 489px kept the composer bottom at ~455px. At 320px, a 340px visible viewport kept the composer bottom at ~306px.
- A simulated viewport change approximates virtual-keyboard geometry but does **not** replace hands-on testing with a real iOS/Android keyboard. Real production AI availability, requests, access and deployment have not been verified, and the live Vercel website has not been updated by this package.
