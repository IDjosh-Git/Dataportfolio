---
target: image pages
total_score: 22
max_score: 36
na_heuristics: 10
p0_count: 0
p1_count: 2
timestamp: 2026-11-19T17-19-30Z
slug: public-projects-html
---
# Image page design critique

Method: degraded single-context (direct review kept in-thread; browser preview unavailable because Chrome is not installed).

Scope: `public/projects.html` project gallery and `public/case-study.html` case detail, including their image rendering and shared styles. Static detector returned seven warnings; the hidden, runtime-hydrated brand-logo images and the loading-progress motion are not gallery defects.

## Design health score

| # | Heuristic | Score | Key issue |
|---|---|---:|---|
| 1 | Visibility of system status | 2/4 | Case-gallery images have no visible loading/error treatment. |
| 2 | Match with real world | 3/4 | Project structure is relevant, but screenshot treatment resembles generic covers. |
| 3 | User control and freedom | 2/4 | No in-place image enlargement; users leave the gallery to inspect a project. |
| 4 | Consistency and standards | 2/4 | Cards use `contain`; case hero uses `cover`; gallery has no dedicated presentation rules. |
| 5 | Error prevention | 3/4 | Links and the cover fallback are handled, though the fallback is generic. |
| 6 | Recognition rather than recall | 3/4 | Titles, categories, and tools provide useful context. |
| 7 | Flexibility and efficiency | 3/4 | Search and category filters make the project library browsable. |
| 8 | Aesthetic and minimalist design | 2/4 | The work is the product, but images are not given a consistent, inspectable stage. |
| 9 | Error recovery | 2/4 | Cover failures fall back to generic text; gallery failures have no tailored recovery. |
| 10 | Help and documentation | n/a | Not applicable to this portfolio surface. |
| **Total** | | **22/36** | **Acceptable; 61%** |

## Design specificity verdict

The project categories, tools, and case-study structure are specific to an analytics portfolio, but the image system does not yet let the analytical work speak for itself. Dashboard screenshots need to remain legible as evidence, not just serve as atmospheric backgrounds. Browser inspection was unavailable, so these observations are grounded in source and static checks rather than a visual screenshot.

## Overall impression and strengths

The project gallery already has useful discovery controls, stable project cards, case-study links, image alt text on uploaded covers, and a fallback for a failed cover. The main opportunity is to make screenshots the visual centerpiece while ensuring the same image rules work across the card, hero, and gallery views.

## Priority issues

- **[P1] Case-study hero crops and darkens the dashboard.** The hero uses `object-fit: cover` and a strong dark overlay. This can crop chart details and reduces image clarity. Put dashboard captures in a framed, aspect-ratio-aware stage using `contain`; keep strong text contrast in a bounded content area rather than shading the entire screenshot. Provide a clear full-size view.
- **[P1] Project gallery images are not a real gallery yet.** The case-study renderer creates bare `<figure><img>` elements with generic alt text; no dedicated `.case-media-gallery` layout or image interaction is defined. Add a responsive grid, descriptive captions/alt text, and keyboard-accessible enlargement with previous/next navigation where multiple images exist.
- **[P2] Image treatment changes between surfaces.** Project covers use `contain` with padding, while case heroes use `cover`; missing covers become a generic “Project overview.” Define one visual system for thumbnails, detail heroes, and supporting evidence, preserving screenshot readability and using an intentional fallback that doesn’t masquerade as project artwork.

## Persona red flags

- **Alex, experienced portfolio reviewer:** category/search controls are useful, but cannot quickly inspect dashboard detail from the gallery; following the case-study link still leads to a cropped/dimmed hero.
- **Jordan, first-time visitor:** the title and category label are clear, but generic evidence-image labels and absent captions do not explain what each screenshot demonstrates.

## Minor observations

The static scan flagged common Inter usage, the loader’s glow/motion, and hidden brand-logo `<img>` placeholders. These are not direct evidence of a broken project gallery; prioritize actual image composition and detail-view behavior over changing fonts or adding more decoration.

## Questions to consider

- Should the project cards prioritize immediate chart legibility, or act as short teasers that open a full-size, uncropped view?
- Can every published case study provide at least one intentional cover and one captioned evidence image?
