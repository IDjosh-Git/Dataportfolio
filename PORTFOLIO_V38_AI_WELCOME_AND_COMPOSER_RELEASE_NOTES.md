# Portfolio V38 — AI welcome and horizontal composers

Built from the Portfolio V37 source archive, retaining the public portfolio, Portfolio Studio, existing themes, authentication, project content, and AI endpoint.

## Floating AI panel

- Replaced the long welcome with: **“Welcome! Ask about projects, skills, or how to get in touch.”**
- Uses that same concise greeting when the user clears the conversation.
- Removed the suggested-question chips and typing autocomplete from **the floating panel only**. The separate on-page AI question prompts and inline autocomplete remain available.
- Kept the full-screen, keyboard-aware mobile panel, scrollable chat history, and green/grey AI service indicator.

## Floating and on-page AI message composers

- The send action now sits **to the right** of the message box, not underneath.
- Both composers use a 9:1 grid (roughly 90% text / 10% send action). At very narrow mobile widths, the send button stays at least 44 pixels wide for touch accessibility, so the ratio adjusts slightly.
- The button stretches to **exactly match the text box height**, including while the text box grows with typed text. The inputs continue to cap their height and scroll internally for long messages.
- The on-page send action is an icon-only button with an accessible “Send question” label; native keyboard submission remains supported.
- Adjusted the existing final AI stylesheet instead of adding another contradictory styling override.

## Validation

- `npm run build` — **72/72 automated checks passed**.
- Rendered browser checks at **1440px, 900px, 390px and 320px** confirmed side-by-side inputs/actions, identical heights for short and long messages, short welcome, no floating suggestion strip, successful clear/reset, and error-free scripts. Mobile keyboard visibility was simulated by shrinking the visual viewport.
- Source checks verified that published projects and admin save workflows were not changed.

This is a source-code build, not a deployment. Production AI requests and physical mobile keyboards have not been tested.
