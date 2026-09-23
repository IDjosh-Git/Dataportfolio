# Collapsible Website Content editor

The **Website Content** tab in `owner.html` now has two levels of collapsible panels: 24 website sections, each containing individually expandable text fields (122 total). A **+** sign opens a section or field and a **−** sign closes it. You can also **Expand all**, **Collapse all**, or search for a field; search automatically opens the relevant field.

Each collapsed field displays a short preview of its current wording. Edits remain in the form when you collapse a field or its parent section. Click **Save all website content** to store the updated wording in the existing Supabase profile. The original section-by-section restore button remains available.

## Publish on Vercel

Extract the ZIP and place its contents directly in your GitHub repository root. If Vercel is connected to that root, keep its **Root Directory** empty, **Framework Preset** set to **Other**, and **Output Directory** as `public` (also set in `vercel.json`). Remove any outdated Root Directory such as a folder from an earlier ZIP. Redeploy after committing.

Open `your-domain/owner.html`, sign in, and choose **Website Content**. Hard-refresh the page if an old version is cached.

**No SQL change is necessary.** This update changes only the owner dashboard's presentation, not the existing `site_copy` database schema or access policies. Existing About Me, skills, projects, AI, YouTube and light/dark mode functionality are retained.
