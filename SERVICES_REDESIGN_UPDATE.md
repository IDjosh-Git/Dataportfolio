# Services Redesign Update

This update redesigns the website's service presentation in two places:

1. The public **What I Do** section near the top of the homepage.
2. The **Services I Offer** panel inside the About section.

## What changed
- Larger editorial heading and stronger introduction.
- Premium service cards with better hierarchy, spacing and hover states.
- Better mobile stacking and responsive behavior.
- Two-column services list inside About, with card-style items.
- Styling remains theme-aware for Wine, Blue, Orange and Solara.

## Technical note
The redesign is applied through:
- `public/services-premium.css`
- `site/services-premium.css`

and both `index.html` files now load that stylesheet as the final visual layer.
