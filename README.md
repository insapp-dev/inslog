English | [中文](README.zh-CN.md)

# inslog

[![npm version](https://img.shields.io/npm/v/@insapp-dev/inslog)](https://www.npmjs.com/package/@insapp-dev/inslog)

A Node.js + Next.js blog app: let authors focus on writing, and readers focus on reading.

**Short URLs, clean UI, secure by default.** Single user, single site, for personal use only. No account system, no passwords, no tracking, no comments, no recommendation algorithm, no pop-ups, no flashy decoration. No multi-user, no admin dashboard, no social features, no analytics, no theme templates.

**Your data stays yours.** Content lives in MongoDB, files in Vercel Blob / S3 / local disk, email via Resend / SMTP. Swap providers whenever you want; you keep your own config. Public deployments must keep the source-code link in the footer.

**Live demo**: [inslog.insapp.tech](https://inslog.insapp.tech) · **Getting started**: [six-part beginner's guide in English](docs/README.md) ([中文文档](docs/README.zh-CN.md))

Install: `npm i @insapp-dev/inslog`

## Who it's for

You write alone, run the site alone, and want short URLs, a clean UI, and full control over your data — inslog fits. If you need comments, memberships, multiple authors, visual customization, or swappable templates, it deliberately doesn't do those and probably isn't for you.

## What it does

- **Home timeline**: date + title, with search, tags, and pagination; public posts are marked `new` within 6 months, pinned posts only change sort order.
- **Posts**: draft / private / public; visitors only see public content, drafts and private posts return 404. Deletion is a soft delete; every save creates a version snapshot so you can diff and restore to any earlier point.
- **Editor**: BlockNote, with headings, lists, quotes, code blocks, tables, images, and file / audio / video blocks; edits are auto-saved locally so an accidental tab close won't lose them, and `Ctrl/Cmd+S` saves to the server.
- **Tags and slugs**: tags are created manually and removed when unused; they can be renamed or merged with old links redirecting automatically. Slugs are generated automatically or entered by hand.
- **Sign-in**: Passkey primary, TOTP secondary; if both are lost, use `RECOVERY_TOKEN`. Credential changes require one-time email confirmation, and every successful sign-in sends a notice to the notification email.
- **Settings**: five groups — Site Info, Appearance, Reading & Writing, Links, Security; includes SEO, search engine verification (add any number of entries, output as HTML meta tags), posts per page, autosave interval, version retention, social links, and footer compliance links (ICP etc.). Theme and UI language apply instantly.
- **Data backup**: request a one-time email link in Settings to download a backup containing the posts / tags / settings collections in standard MongoDB format, ready to import back. A reminder is sent once a month on visit.
- **Markdown export**: once signed in, download a `.md` zip of all public posts from Settings — one file per post with title / date / tags / original URL, ideal for importing into an AI knowledge base or docs system. Drafts, private, and deleted posts are excluded.
- **Feeds & files**: RSS, sitemap, robots.txt, custom 404; public posts only.

## Deployment

Vercel is recommended: set **Production Branch / Branch Tracking** to `main` so pushing to `nightly` won't affect your live site.

1. Import `insapp-dev/inslog`, choose **Next.js** as the Framework Preset, leave Root Directory empty, and click **Deploy**.
2. Open `/setup`, fill in the database URI, database name, `RP_ID`, `ORIGIN`, pick your mail and storage providers, and click **Generate .env file**.
3. Import the downloaded `.env` into Vercel environment variables and redeploy; the DB name must be explicit. `AUTH_SECRET` and `RECOVERY_TOKEN` are generated automatically and never shown on screen.
4. Return to `/setup` and click **Check configuration & finish setup**. On success you'll be redirected to the sign-in page.
5. Sign in from `/login?recovery=1` with `RECOVERY_TOKEN`, then set your notification email and bind Passkey and TOTP in Settings.

Self-hosting: put `.env` in the project root, run `npm run build && npm run start`, and restart the service. Non-Vercel deployments can use local file storage; on Vercel, settings must be stored in MongoDB.

**The app never writes server environment variables for you.** All env vars are secrets and stay in your server-side `.env` / platform dashboard — never in posts, screenshots, chats, or public repos. There is no reset flow; after using `RECOVERY_TOKEN`, you may delete it manually (leaving it in place causes no error).

The MongoDB database name must be explicit: `MONGODB_DB_NAME` or the path in the connection URI; a non-existent database name is created automatically. On Vercel, allow `0.0.0.0/0` in Atlas Network Access.

`NEXT_PUBLIC_SITE_URL` is optional and falls back to `ORIGIN`; `SETTINGS_STORE` can be `mongodb` or `file`; UI language is switched in Settings.

## Local development

```bash
npm install
npm run dev
```

Useful commands:

```bash
node scripts/test-connection.mjs  # read-only connectivity test
node scripts/seed-demo.mjs        # seed demo data
npm run backup                    # export posts / tags / settings, excluding credentials
npx tsc --noEmit
npm run build
```

There are no test / lint scripts; verify with the commands above plus manual behavior checks.

## Contributing

- Send changes to `nightly`, let them run there for a while to confirm they're solid, then have a maintainer sync to `main`; `main` is the release branch and must never be pushed to directly.
- Release command: `npm run release` (run on `nightly`, force-pushes nightly → main). Formal versions are tagged and published as GitHub Releases by the maintainer.
- Commit messages are short Chinese sentences describing what changed.
- Code comments are in Chinese, files encoded in UTF-8.
- When changing UI copy, update `locales/en.json`; missing translations fall back to Chinese.
- No theme templates / appearance presets; no over-design.

## License

MIT License, with an additional requirement: public deployments must keep a visible link to the source repository in the footer. The link is fixed in `src/components/SiteFooter.tsx` and is not configurable in Settings.
