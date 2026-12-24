English | [中文](../06-常见问题与反馈.md)

# 6. FAQ & feedback

This page collects the most common issues and how to report a bug. Search here first — most questions already have an answer.

## Installation & deployment

**Q: After the first deploy, the site won't open / shows an install prompt?**
The database isn't configured yet, which is normal. On the first deploy go to `/setup`, configure the database, download `.env`, import it into your platform, redeploy, then come back and click "Check configuration & finish setup".

**Q: "Check configuration & finish setup" says something is missing?**
It reads the **config actually active on the server**, not the draft in your browser inputs. Fill in `.env` as instructed, then **restart the service or redeploy** — changing `.env` without restarting has no effect — then refresh `/setup` and retry.

**Q: Database URI entered but can't connect?**
Check two things: the username/password in the URI, and whether Atlas Network Access allows your IP. Vercel's egress IPs aren't fixed, so adding `0.0.0.0/0` is simplest (secured by a strong password). Redeploy after changing it.

**Q: It says "database connected but sign-in credentials can't be read"?**
The database user lacks permissions. For safety, inslog disallows unauthenticated config edits in this state. Grant the user sufficient read/write permissions in your database console and try again.

**Q: Where are site settings stored, and can I change it if I picked wrong?**
`SETTINGS_STORE` is a server startup config and isn't in Settings. To change it, edit `.env` and redeploy. MongoDB (the default) is the easiest, since settings are backed up with the database.

## Sign-in & authentication

**Q: What is `RECOVERY_TOKEN`, and what if I lose it?**
It's the emergency key generated during setup, used to get in when both daily keys (Passkey and authenticator) are lost. Save it immediately after setup. If you truly lose it, the sign-in page has a **Generate recovery token** button — but you must add the new token back to `.env` or Vercel env vars and restart/redeploy before it works.

**Q: Can't sign in after switching phones or computers?**
Passkeys are bound to the device and domain. On a new device, sign in with the authenticator's 6-digit code or `RECOVERY_TOKEN`, then bind a new Passkey in Settings. It's best to bind a Passkey on two devices in advance.

**Q: Passkey stopped working after changing domains?**
Expected — Passkeys are strongly bound to the domain. Sign in with the authenticator or emergency key and rebind. Try not to change domains later.

**Q: Browser says the Passkey request failed?**
Click the button again; if it keeps failing, open the site in a fresh private tab and retry. Still stuck? Sign in with the authenticator's 6-digit code.

**Q: Why do adding a Passkey / binding an authenticator require email confirmation?**
It's the last line of account protection. These actions send a single-use confirmation email to your notification email, valid for 10 minutes. You must open the confirmation page and submit before the change takes effect. No email? Check your mail config and spam folder.

**Q: Not receiving email?**
Check in order: is the notification email set in Settings → is the mail provider configured on the server (`RESEND_API_KEY` / SMTP fields) → is the sender domain verified → did you check spam? Sign-in notices, credential changes, backup links, and monthly reminders all depend on this chain.

## Writing & content

**Q: I closed the page and lost a half-written post?**
Check that "Autosave interval" in Settings is greater than 0. When enabled, content is saved periodically to your local browser and reopening the write page offers to restore it. Note this only works on the **same device and same browser**; it doesn't sync across devices. Press `Ctrl/Cmd+S` to save manually at any time.

**Q: Images pasted into a post don't show up?**
The image files live in object storage; the post only stores URLs. Check that your storage service is healthy, the token hasn't expired, and (for S3) the bucket allows anonymous reads. Backups contain only URLs, not the image files — if storage is lost, images must be re-uploaded.

**Q: Can visitors see draft or private posts?**
No. Drafts and private posts are completely invisible to visitors, return 404, and don't appear in the home timeline, search, RSS, or sitemap. Only you can see them (with markers) after signing in.

**Q: What happens when publishing a draft?**
A confirmation dialog appears to prevent accidentally exposing content. It's saved as public only after you confirm.

**Q: Can I recover a deleted post?**
Deletion is a soft delete: the data remains in the database, but it disappears from the front end immediately and its slug is released. There is currently **no UI** to recover a deleted post. If this matters to you, take a backup before deleting — backups include soft-deleted posts, so recovery from a backup is technically possible.

**Q: How do I make a post appear higher up?**
Check **Pinned**. Pinning only affects sort order; no badge is shown.

## Search & indexing

**Q: How do I get search engines to index my site?**
First make sure posts are **public** — drafts and private posts aren't in the sitemap and won't be indexed. Then submit `https://your-domain/sitemap.xml` to Google Search Console, Bing Webmaster Tools, and Baidu Webmaster Tools (each has a submission entry). Search engines will eventually find your links without this, but submitting is faster and lets you see crawl status.

**Q: I'm on a subdomain and can't do CNAME verification or upload a verification file?**
Use HTML tag verification. Add an entry under Site Info → **Search engine verification** in Settings: title `Google` or `Baidu`, token from the platform, save, then click Verify on the platform. The app outputs it as a meta tag in the home page's `<head>`, so you don't need to touch DNS or server files.

**Q: I deployed two sites from the same program — will verifications conflict?**
No. Verification tokens live in each site's own settings; each site has its own entries and they don't interfere.

## Backup & restore

**Q: My backup link expired / I already downloaded once?**
Links are valid for 30 minutes and single-use. Request a new one by clicking "Send backup link" again in Settings.

**Q: Can I import a backup directly to restore?**
Yes, but follow the steps in [part 5](05-data-backup.md) using MongoDB's `mongoimport` or Compass / Atlas. These JSON files are Extended JSON — don't open and re-save them in a regular editor. After restoring, sign in with `RECOVERY_TOKEN`, rebind Passkey and authenticator, and confirm object storage is still intact.

**Q: Does the site back up automatically?**
No. The monthly reminder just emails you to sign in and download a backup; there's no link inside and no automatic backup. The initiative stays with you.

**Q: Can I use the backup zip to import posts into an AI knowledge base / note app?**
Not ideal. Backup zips are for database restore and contain JSON. Use the **Download Markdown** button in Settings → **Reading & Writing**: one click exports all public posts as a `.md` zip, one file per post, ready for an AI knowledge base or note app. It only exports public posts — drafts, private, and deleted ones are excluded.

## Reporting a bug

If none of the above solves it, it may be a bug. Reports are welcome.

**Where**: GitHub Issues at `insapp-dev/inslog`. Open a new issue and include:

- **What you did**: reproduction steps, as specific as possible;
- **What you expected** and **what actually happened**;
- **Environment**: Vercel or self-hosted, which browser;
- **Error message**: paste any on-screen error verbatim.

**Important when reporting** (this affects your security):

- **Never paste `.env` contents**, database URIs, API keys, tokens, or `RECOVERY_TOKEN`;
- **Never paste your email, domain, or other private info** — say "my domain" instead of the real one;
- **Don't upload screenshots containing secrets**. Check the frame before attaching.

In short: describe the problem and symptoms, but redact anything that looks like a password, key, or address. The maintainer needs to know "what went wrong", not "what your keys are".
