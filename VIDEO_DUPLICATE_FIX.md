# Fix: Cannot add a second YouTube video

The `portfolio_videos.youtube_id` field is unique because each YouTube upload has one 11-character ID. The existing saved video in this portfolio is **WatchSales**, ID `ggqvGaKUxtk`. Different links to this same video (for example `youtu.be/...` and `youtube.com/watch?v=...`) are the same upload.

## Changes

- The owner editor displays the extracted video ID as soon as you paste a link.
- Before saving, it checks for an existing matching video, displays its title, and offers **Edit existing video** rather than showing a raw database error.
- The add form clears the previous URL, title and editing state so a second upload starts fresh.
- A different video's 11-character ID creates a new entry. Editing an existing video cannot take another video's ID.
- If a concurrent save causes a `23505` duplicate error after the check, the dashboard refreshes and offers **Edit existing video**.
- The unique database constraint is intentionally preserved. Nothing was deleted or modified in the connected Supabase database.

## To add a second video

1. Deploy the contents of this ZIP over the existing Idowu Joshua repository. Keep `public/`, `api/`, `lib/`, and `vercel.json` at the repository root.
2. Open `/owner.html`, sign in, select **YouTube videos**, click **+ Add video**.
3. Copy the URL directly from the **different** YouTube video or Short, paste it into **YouTube video URL**, and check the **Detected video ID** text. It must be different from `ggqvGaKUxtk` to add a distinct upload.
4. Enter its title, select **Publish this video**, and click **Publish video**.
5. If the ID matches an existing saved video, choose **Edit existing video** instead. Do **not** delete the `portfolio_videos_youtube_id_key` constraint, create a new table, or rerun the full SQL setup.

## Verification

`python tests/test_youtube_editor.py` tests duplicate links, editing, distinct uploads, conflicting edits, invalid links, and simultaneous-save duplicates in a real headless Chromium browser with **mocked database responses**. It does not make production writes. After deployment, verify the dashboard with a genuine second YouTube URL.
