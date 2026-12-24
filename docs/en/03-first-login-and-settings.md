English | [中文](../03-首次登录与站点设置.md)

# 3. First sign-in & site settings

Your site is live but has no sign-in method yet — that's normal. This guide gets you in for the first time with the emergency key, sets up your daily sign-in methods, and walks through the site settings.

## First sign-in: enter with the emergency key

After the setup wizard's configuration check passes, you're redirected to the sign-in page with the emergency login entry shown. If you arrive from elsewhere, open the sign-in page manually and scroll to **Emergency login**.

1. Paste the `RECOVERY_TOKEN` generated during setup (the long value in `.env`) into the "Recovery token" field.
2. Click **Enter**.

Once in, the page reminds you: "Signed in with the recovery token. Please bind Passkey and an authenticator in Site Settings as soon as possible."

This key is temporary. Your goal now is to bind two daily keys and then (optionally) delete the recovery token.

> Didn't save `RECOVERY_TOKEN`? The sign-in page has a **Generate recovery token** button to create one on the spot. But you must add it back to your server `.env` or Vercel env vars and restart/redeploy before it can be used to sign in. The generated token is shown only once — copy and save it immediately.

## Bind your two daily keys

In the **Security** group of Site Settings, do two things in order.

### First key: Passkey (primary)

Passkey is passwordless sign-in using your device (fingerprint, face recognition, or a hardware key) — convenient and phishing-resistant.

1. Click the add button in the **Passkey** section.
2. Follow the browser prompt: fingerprint / face / device PIN / hardware key.
3. Give it an identifiable name (e.g. "My laptop") so you can tell keys apart later.

Key points:

- Passkeys are **bound to the domain**. If you change domains later, existing Passkeys stop working; sign in with the recovery token or authenticator and bind again.
- Bind at least **two everyday devices** (e.g. laptop and phone), so losing one doesn't lock you out.
- Adding/removing a Passkey sends a confirmation email to your notification email — so set that first (next section), or these operations won't work.

### Second key: Phone authenticator (TOTP backup)

An authenticator generates six-digit codes as a fallback when Passkey isn't available.

1. Click bind in the **Phone authenticator** section.
2. Scan the QR code with an authenticator app on your phone (Google Authenticator, 1Password, Authy, etc.).
3. Enter the 6-digit code shown in the app to finish binding.

Key points:

- **Keep your recovery codes / QR code safe**. If you lose your phone or reinstall the authenticator app without recovery codes, you'll have to use the emergency key.
- Binding, re-binding, and unbinding an authenticator all require email confirmation, so they also depend on the notification email.
- Before switching phones, unbind on the old device and rebind on the new one — don't wait until the old phone is lost.

### About the notification email

The **notification email** is at the top of the Security group. It's inslog's only channel to reach you:

- every successful sign-in sends a notice (time, IP, device);
- binding/unbinding an authenticator and adding/removing Passkeys send confirmation emails;
- backup download links are sent here;
- monthly backup reminders are sent here.

Set and save this first, before doing the bindings above. If mail doesn't arrive, check that your mail provider is configured correctly ([part 1](01-know-and-prepare.md)), that the sender domain is verified, and your spam folder.

## Site settings explained

Settings has five groups. After editing, click **Save** at the bottom to submit everything at once. Unchanged fields aren't submitted, so there's no risk of accidentally altering them.

### Site Info

- **Site name**: shown in the header and browser title, and used as the signature in emails. Required.
- **Description**: a one-line description of the site.
- **Author**: author byline.
- **Title / Description / Keywords**: SEO fields. Blank title falls back to the site name, blank description to the site description; keywords are comma-separated.
- **Search engine verification**: prove ownership of your site to search engines so they index it and show results. Each entry has a **title** and a **token**: the title is just a label for you (`Google`, `Baidu`, `Bing`, etc.), and the token is the verification code from that platform. Click "Add" for as many entries as you need; blank entries are not emitted, and unused ones can be removed.

  To use it: when verifying your site in Google Search Console or Baidu Webmaster Tools, choose **HTML tag verification**, paste the token they give you here, save, then click "Verify" on the platform. The app outputs it as a meta tag in `<head>`. This is the easiest route for subdomains or when you can't edit DNS or upload a verification file.

  Use a common name as the title and the app maps it to the required meta name automatically: Google / 谷歌 → `google-site-verification`, Baidu / 百度 → `baidu-site-verification`, Bing / 必应 → `msvalidate.01`; Yandex, 360, and Sogou are also recognized. If you enter a standard name directly (e.g. `google-site-verification`), it's output as-is. Multiple sites can each have their own entries without interfering.

### Appearance

- **Theme**: light / dark / follow system.
- **UI language**: 中文 / English. Interface copy switches immediately.
- **Favicon**: the small icon in the browser tab — image URL or upload.
- **OG image**: the image shown when sharing on social platforms.
- **Footer text**: shows `© 2026` when blank; enter text to replace it entirely.

> The source repository link in the footer is fixed and cannot be edited here — it's an additional requirement of the project's license.

### Reading & Writing

- **Posts per page**: how many posts appear per page on the home timeline (1–50).
- **Autosave interval (minutes)**: how often drafts are saved to your **local browser** while writing. Set 0 to disable. Note this draft only exists on the device you're writing on and isn't synced to the server.
- **Revisions to keep per post**: how many pre-save snapshots to retain (0 = unlimited). Oldest are pruned automatically when exceeded. [Part 4](04-writing-and-revisions.md) explains how to use them.
- **Post export**: a "Download Markdown" button that packages all **public posts** into a `.md` zip on click — no email, no waiting for a link. One file per post with title, date, tags, and original URL; images and attachments keep their external links in the body. Drafts, private, and deleted posts are excluded. Use this to import into an AI knowledge base, note app, or docs system.

### Links

- **Social links**: shown on the home page as your social accounts; each has a title and URL (`http`, `https`, `mailto` supported).
- **Footer links**: shown separately at the bottom of the footer, for compliance info such as an ICP filing number. Titles and URLs are rendered as plain text only; code won't execute.

Both groups support adding/removing entries, and the `↑` / `↓` buttons on the right of each row reorder them; the page displays them in this exact order. The first row can't move up and the last can't move down.

One security note worth stating: **anything entered here is treated as plain text**, never executed as HTML/JS; URLs only allow `http`, `https`, and `mailto`, and other schemes (such as `javascript:`) are discarded.

### Security

- **Notification email**: covered above — set this first.
- **Passkey**: add, remove, rename.
- **Phone authenticator**: bind, unbind.
- **Data backup**: a "Send backup link" button, explained in detail in [part 5](05-data-backup.md).

## An easy-to-miss point: where settings are stored

Where your settings live depends on `SETTINGS_STORE` chosen during setup:

- By default, in MongoDB and backed up together with the database;
- If you chose "config file", in `config/settings.json` on the server, which is **not** included in database backups.

The top of the Settings page tells you which one is active. Most people should stick with the default MongoDB.

## Checklist

- [ ] Signed in successfully with `RECOVERY_TOKEN`
- [ ] Bound a Passkey on at least one device
- [ ] Bound a phone authenticator and saved your recovery method
- [ ] Set a notification email and confirmed you can receive test mail
- [ ] Filled in and saved Site Info, Appearance, Reading & Writing, and Links as needed

Next, [part 4: Writing & version management](04-writing-and-revisions.md) covers the core workflow: writing posts, managing tags, and recovering from history when something goes wrong.
