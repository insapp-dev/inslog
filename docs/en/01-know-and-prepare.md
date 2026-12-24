English | [中文](../01-认识与准备.md)

# 1. Getting to know inslog & preparing

This guide helps you decide whether inslog is right for you, and gathers everything you need before deploying. Once ready, continue with [part 2: Deployment](02-deploy.md).

## What is inslog

inslog is a minimal personal blog program. It does one thing: lets you write with peace of mind, and lets readers read in peace.

The home page is a chronological list of posts with only dates and titles; click one to read the body. No excerpts, covers, or cards; no comments, analytics, or recommendation algorithm; no account system — there is only one author in this world.

- **Short URLs, clean UI, secure by default**: single user, single site, for personal use only.
- **Your data stays yours**: posts live in your own MongoDB, images and attachments in your chosen object storage or local disk, email via your own mail service. Switching providers, migrating, and backing up are entirely up to you.
- **Only two places require signing in**: writing posts and site settings. Readers never need an account.

## Who it's for

inslog fits if you want:

- to write quietly without being buried in dashboards, config panels, or plugin settings;
- a single-user site with no collaboration, comments, or social features;
- to spend ten minutes filling in config once in exchange for a site that is entirely yours;
- to be able to take all your data with you, rather than being locked into a platform.

## Who it's not for

Let's be upfront so you don't find out after installing:

- You need **comments, analytics, memberships, or multiple authors** — inslog doesn't do these and doesn't plan to.
- You want **themes, templates, or drag-and-drop customization** — the UI is fixed, with only light/dark mode and a few toggles.
- You don't want to touch **databases or environment variables** at all — even on Vercel, you must enter a database connection string once.
- You need a **strict multi-user permission system** — inslog has a single author identity and no user system.

If you're in the second group, inslog will likely disappoint; if you're in the first, read on.

## Three things to prepare before going live

The whole installation flow is: prepare services → deploy → fill in config on the web → download the generated `.env` → import it into your platform or save it on your server → come back and click "Check configuration & finish setup". The app **will not** write server environment variables for you; you always keep the config file yourself.

So prepare three things in advance:

### 1. A MongoDB database

Posts, tags, and site settings live here. Any MongoDB works:

- **MongoDB Atlas** (most common, has a free tier): sign up, create a Cluster, create a read/write user under Database Access, and note the **connection URI** (like `mongodb+srv://user:password@cluster/...`).
- Self-hosted MongoDB, Railway, or a container instance also work, as long as you have a connection URI.

Two things you must remember:

- Use an **explicit database name** (for `MONGODB_DB_NAME`). If the name doesn't exist yet, setup creates it automatically. Don't leave it empty, or you may connect to some other database in the cluster.
- With Atlas, **allow your access IP in Network Access**. Vercel's egress IPs are not fixed, so the simplest option is `0.0.0.0/0` (allow all sources), paired with a strong password.

> The connection URI contains a password and is a secret. Only put it in server-side config; never post it in chats, screenshots, or public repos.

### 2. A mail provider

Sign-in notices, confirmation emails for adding/removing authenticators, and single-use backup download links all go through it. Without a mail provider, these security features won't work. Pick one:

- **Resend** (recommended, HTTP API, least config): sign up, **verify your domain** (add SPF/DKIM records), then create an API Key. Note `RESEND_API_KEY` and a sender address (like `inslog <no-reply@yourdomain>`).
- **SMTP** (QQ, Gmail, or self-hosted all work): note the server address, port, username, password (QQ/Gmail use an **app password**, not your login password), and sender address. Common combos are port `465` with implicit TLS, or port `587` with STARTTLS.

> The sender address must use your own, verified domain, or mail will likely be flagged as spam or fail to send.

### 3. A place for images and attachments

To paste screenshots or drag in files while writing, you need somewhere to store them. Pick one based on how you deploy:

| Option | Best for | What to prepare |
|---|---|---|
| **Vercel Blob** | Deployed on Vercel, least hassle | Create a Blob store in your Vercel project's Storage, enable auto-injection of the read/write token; the token goes into env vars automatically |
| **S3-compatible** | Cloudflare R2, MinIO, AWS S3, Alibaba Cloud OSS, etc. | Endpoint, region, bucket name, access keys, and the bucket's public URL (bucket must allow anonymous reads) |
| **Local disk** | You have a server with a writable filesystem | A writable directory (default `uploads`); for multi-instance deployments it must be shared |

Images and attachments are **not stored in the database** — only their URLs are. This matters when we cover backups in [part 5](05-data-backup.md).

## An optional decision: where to store settings

Site settings (site name, description, social links, etc.) can live in two places, controlled by `SETTINGS_STORE` in the setup wizard:

- **MongoDB (default, recommended)**: settings are backed up together with the database, making migration and full restore easiest.
- **Config file** `config/settings.json`: only available when the filesystem is writable (not on Vercel). Its upside is that you can edit settings without connecting to the database, but this file is not included in database backups.

If unsure, stick with the default MongoDB.

## You also need a domain

**Register your own domain rather than relying only on the free `*.vercel.app` subdomain.** Free subdomains have severe latency in mainland China, making the site noticeably slow for readers. Your own domain improves access speed and is a prerequisite for Passkey to work properly. Domains are inexpensive; this step is worth it.

Passkey (passwordless sign-in) requires a stable domain — don't change it after deployment. Prepare a domain that can point to Vercel or your server, and work out two values:

- **Passkey Relying Party ID** (`RP_ID`): the domain itself, without `https://`, port, or path. For `https://blog.example.com`, normally use `blog.example.com`.
- **Site origin** (`ORIGIN`): the full URL, e.g. `https://blog.example.com`. Confirmation email links point here, so a typo sends users elsewhere.

Getting these wrong causes the browser to reject Passkey registration and email links to point to the wrong place. The setup page checks them against the current domain in real time.

## Ready?

You should now have:

- [ ] MongoDB connection URI and an explicit database name
- [ ] A mail provider's API key / SMTP credentials and a sender address
- [ ] A chosen image storage option (Blob is easiest on Vercel)
- [ ] A domain, plus `RP_ID` and `ORIGIN` derived from it

Next, [part 2: Deployment](02-deploy.md) will get your site running and walk through the setup wizard. Keep your secrets handy — you'll need them there.
