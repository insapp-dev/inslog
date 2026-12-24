English | [中文](../04-写作与版本管理.md)

# 4. Writing & version management

This is the part you'll use most: how to write a post, manage tags, and recover content when something goes wrong.

## Entering the editor

After signing in, open the write entry from the home page (or the small button near the footer). You can create a new post or open an existing one to keep editing.

From top to bottom, the write page has:

- title
- tags
- post body editor
- visibility, pinned, slug, and other settings
- save / delete buttons and the version history entry at the bottom

## Writing a new post

### Step 1: Enter the title

Type the title in "Post title". If left blank when saved, the post shows as "Untitled".

### Step 2: Pick tags

Tags categorize posts. Two ways:

- **type a tag name in the input and press Enter** — creates a new tag;
- pick from existing tags in the list.

Tag behavior:

- **Unused tags are removed automatically**. Remove a tag from a post and no other post uses it, and it disappears from the tags collection.
- The tag bar at the top of the home page filters posts; click a tag to see only that category.

### Step 3: Write the body

The body uses a block editor (BlockNote): build content like stacking blocks. Supported formatting:

- headings (levels 1–3)
- bold, italic, underline, strikethrough, highlight, inline code
- ordered and unordered lists
- quotes, code blocks
- dividers, tables
- images, plus file, audio, and video blocks

**Paste and drag-and-drop**: paste a screenshot directly into the body or drag in a file, and it uploads automatically to the storage you chose during setup (Vercel Blob / S3 / local disk); the post only stores the URL. Images are compressed automatically; files / audio / video are stored as-is.

The editor has no alignment buttons, no checklist, and no toggle blocks — deliberately omitted to keep things simple.

### Step 4: Set visibility, pinning, and slug

- **Visibility**: choose one
  - **Draft**: only visible to you when signed in; marked in the list;
  - **Private**: also only visible to you, but sorted by its proper publication date;
  - **Public**: visible to everyone. Switching from Draft/Private to Public prompts a confirmation to prevent accidental exposure.
- **Pinned**: when checked, the post appears at the top of the list; affects sort order only, no badge shown.
- **Post address (slug)**: generated automatically (Chinese converted to pinyin) when blank, or entered manually. Only lowercase letters, digits, and hyphens are allowed. Existing slugs remain compatible, and old links still work after changing the slug.

### Step 5: Save

The bottom button changes with visibility:

- **Save draft** / **Save as private** / **Publish** (public).

Click once to save. On success you're taken straight to the post page to see the result.

**Autosave**: while writing, content is periodically saved to your **local browser** at the interval set in Settings (enabled by default). If you accidentally close the tab or the browser crashes, reopening the write page offers a draft you can restore or discard. This local draft only exists on the device you're writing on — it isn't synced to the server and creates no server-side revision.

Press `Ctrl/Cmd + S` to save directly, same as clicking the button.

## Version management

Every time you **save** a post, the server snapshots the previous version before overwriting it. Autosave does not create server versions. This is "version history".

### Viewing history

Click **Version history** on the write page to list the post's snapshots. Each entry shows:

- timestamp and reason ("Before save" or "Backup before restore");
- title, tags, visibility, word count.

The list only loads summaries; clicking an entry loads the full content.

### Diffing and restoring

Click an entry to open a detail dialog with:

- the snapshot's timestamp, reason, title, tags, visibility, word count;
- **Body diff**: a line-by-line comparison against the currently saved version, showing which lines changed.

There are only two buttons at the bottom: **Cancel** and **Restore to this point**.

Clicking "Restore to this point" asks for confirmation once more, then:

1. saves your **current content** as a new version first (marked "Backup before restore"), so nothing is lost;
2. restores the post to the selected version, keeping the slug unchanged.

In other words, restoring is itself reversible — if you regret it, the pre-restore content is still in history.

> The "Revisions to keep per post" setting controls how many snapshots are kept; 0 means unlimited. Oldest are pruned when exceeded.

## Deleting a post

**Delete this post** at the bottom has a confirmation step.

Deletion is a **soft delete**: the post is marked deleted and treated as nonexistent in the home timeline, post page, search, RSS, and sitemap (direct access returns 404), but the data remains in the database. Its slug is released and can be reused by a new post.

There is currently no UI to "recover a deleted post" — think before deleting.

## How visibility affects readers

A quick reminder of what each state actually does:

- Visitors only see **public** posts;
- **Drafts** and **private** posts are completely invisible to visitors, return 404, and don't appear in the home timeline, search, RSS, or sitemap;
- When you're signed in, the home timeline shows all posts with draft/private markers;
- Public posts are marked `new` in the list for 6 months after publication; pinned posts show no badge.

## Full workflow summary

Create → title → pick/create tags → write body (paste images/files) → set visibility → set slug → save & publish.

Made a mistake → version history → pick an entry → view diff → restore to this point.

Don't want it anymore → delete (soft delete, immediately gone from the front end).

Next: [part 5: Data backup](05-data-backup.md) covers something important but rarely used — taking your posts with you in full, and how to recover if things go wrong.
