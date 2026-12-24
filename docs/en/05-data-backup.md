English | [中文](../05-数据备份.md)

# 5. Data backup

This guide covers how to take all your data with you and how to restore it if something goes wrong. You won't need backups day to day, but they're the final safeguard behind "your data stays yours". Do one backup as a practice run to confirm it downloads and makes sense.

## What's in a backup, and what isn't

The downloaded zip contains:

- **posts.json**: all posts, including body, tags, visibility, and soft-deleted posts;
- **tags.json**: the tags collection;
- **settings.json**: site settings (a single document);
- **posts/ directory**: plain Markdown versions of every post, for human reading — not needed for database import;
- **恢复说明.txt**: restore instructions (in Chinese).

**Only these three collections are backed up** — posts, tags, settings. Nothing else.

Explicitly not backed up:

- **Sign-in credentials**: Passkeys, authenticators, pending confirmation records — security-sensitive data, intentionally excluded;
- **Image and attachment files**: they live in object storage (Vercel Blob / S3 / local disk); the backup only contains their URLs;
- **Internal state**: such as the timestamp of the last monthly backup reminder.

Keep these three points in mind so you know what extra work a restore requires.

## How to download a backup

Two prerequisites: a mail provider configured on the server, and a **notification email** set in Settings. If not set, the backup panel tells you to fill it in first.

1. Go to Site Settings → **Security** → **Data backup**.
2. Click **Send backup link**.
3. An email is sent to your notification email; open the link there to download the backup zip.

Two limits on the link:

- **Valid for 30 minutes**, then expires;
- **Single use**, cannot be reused after one download.

So confirm you can receive mail before clicking send, and download promptly. If it doesn't arrive, check spam and then your mail config.

## Monthly reminder

Each time you **open the home page**, the site checks whether more than 30 days have passed since the last reminder.

- If over 30 days, a reminder email is sent to your notification email saying it's time to sign in and download a backup — **with no action link inside**; you must sign in and request one yourself;
- Otherwise nothing is sent;
- The first visit after installation only records a baseline timestamp; no immediate nagging.

This check runs in the background and doesn't slow down the home page. It's a "check on visit", not an automatic backup — **inslog will not back up automatically, and shouldn't**, because the initiative stays with you.

## How to recover if your data is broken

The steps below are for "the database failed and you need to rebuild it in a new one". Not needed for daily use.

### Step 1: Install MongoDB import tools

Restore uses MongoDB's official `mongoimport` CLI (or the web import feature in MongoDB Compass / Atlas). It may not be installed yet — install MongoDB Database Tools.

### Step 2: Unzip the backup

Extract the downloaded zip and find `posts.json`, `tags.json`, and `settings.json`.

> Never open and re-save these JSON files in a regular text editor. They are **MongoDB Extended JSON**: `_id` is written as `{"$oid":...}` and dates as `{"$date":...}`. Re-saving in an editor turns them into plain strings and breaks the site on import.

### Step 3: Import the three collections

Replace `<connection-uri>` with your MongoDB connection URI and `<dbname>` with the **original database name** (the `MONGODB_DB_NAME` in `.env`, which must match the original). Run these in order:

```bash
mongoimport --uri "<connection-uri>" --db <dbname> --collection posts --file posts.json --jsonArray
mongoimport --uri "<connection-uri>" --db <dbname> --collection tags --file tags.json --jsonArray
mongoimport --uri "<connection-uri>" --db <dbname> --collection settings --file settings.json --jsonArray
```

If the target database already has data and `_id` values may collide, add `--drop` to each command to clear the collection before importing. **`--drop` deletes all existing data in that collection — only add it if you're sure.**

### Importing with a GUI (optional)

Prefer not to use the command line? Use MongoDB Compass or the Atlas web UI:

- **Compass**: connect → select the database → Import Data → choose `posts.json` → set target collection to `posts`, format JSON/Extended JSON → Import. Import `tags.json` to `tags` and `settings.json` to `settings`.
- **Atlas**: Database → select the database → Import Data → upload the corresponding JSON → enter the collection name.

### Step 4: Required steps after restoring

After importing, open the home page and confirm posts and settings look right, then do three more things:

1. **Re-bind your sign-in methods**. Backups exclude sign-in credentials, so the new database has no Passkeys or authenticators. Sign in with `RECOVERY_TOKEN`, then bind Passkey and TOTP in Settings.
2. **Confirm object storage is still there**. Images and attachments aren't in the backup — only their URLs. Make sure your Vercel Blob / S3 / local directory and its files still exist so images show up. If storage is gone too, re-upload the images.
3. **Re-check configuration**. Confirm the connection URI in `.env` points to the new database with the right database name, and that the service has been restarted / redeployed.

Only once all three are confirmed is the restore complete.

## Common questions

**Q: Can I restore a backup with one click in the web UI?**
No, deliberately. Restoring a database with standard MongoDB tools is more reliable and portable, and avoids exposing a database-writing endpoint on the web — a significant security risk. Import yourself with Compass or `mongoimport`.

**Q: Is the CLI backup the same as the web download?**
Yes, identical content. The repo also provides a command for local backups:

```bash
npm run backup
```

It exports the same content as the web download, suitable for scheduled runs on your server (e.g. cron daily, storing the zip elsewhere). The web entry is for grabbing a one-off copy manually.

**Q: How often should I back up?**
Depends on how often you write. The monthly reminder is a floor, not a recommended maximum. Write often → back up more often, and keep more than one copy — another device or cloud drive is safer.

Next: the final [part 6: FAQ & feedback](06-faq-and-feedback.md) covers frequent questions and how to report bugs.
