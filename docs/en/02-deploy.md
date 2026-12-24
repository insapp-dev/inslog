English | [中文](../02-部署上线.md)

# 2. Deployment

This guide gets your site running and walks you through the essential setup wizard. Choose a path based on your situation: Vercel or your own server. The **setup wizard steps are identical** on both paths; only how you save `.env` differs.

## Route A: Deploy on Vercel (recommended)

Vercel is the native platform for Next.js apps and makes configuration and auto-deploying easiest.

### Step 1: Import the repository

1. Sign in to Vercel and click **Add New → Project**.
2. First **fork `insapp-dev/inslog` to your own GitHub account**, then import from your fork (Vercel doesn't let regular users import repos under someone else's organization directly; forking also gives you control over your site's update cadence). Follow the prompts to authorize Vercel to access your GitHub.
3. Choose **Next.js** as the Framework Preset, leave Root Directory empty, keep other defaults, and click **Deploy**.
4. The first deploy may fail or show a bare shell — that's normal, because the database isn't configured yet.

### Step 2: Set Production Branch to main

In your project's **Settings → Git**, find **Production Branch** and confirm it points to `main`.

This matters: `main` is the release branch and `nightly` is the development branch. If branch tracking points to `nightly`, pushing code to `nightly` will directly affect your live site. Setting it to `main` means only formal releases update your site.

### Step 3: Bind your domain

In **Settings → Domains**, add your prepared domain and follow the instructions to add a DNS record at your registrar. Once it propagates, use that domain to access the site.

> You can use the free `*.vercel.app` domain to run through the flow first, but **don't use it long-term**: latency in mainland China is severe. For a real audience, switch to your own registered domain (and ICP-filed if hosting in mainland China).

### Step 4: Run the setup wizard

Open your site using your domain. Because the database isn't configured yet, the home page shows a setup entry — click it to open the `/setup` wizard.

The wizard is a single screen with three sections:

- **Database connection**: connection URI, **database name**, and where to store site settings (`SETTINGS_STORE`, defaults to MongoDB).
- **Domain**: Passkey Relying Party ID (`RP_ID`) and site origin (`ORIGIN`).
- **Mail & file storage**: choose a mail provider (Resend / SMTP) and a file storage option (Vercel Blob / S3 / local disk), then fill in the corresponding fields.

Fill in each item using what you prepared in [part 1](01-know-and-prepare.md). Already-configured items show "configured" but **never reveal their values** — intentionally, so secrets aren't echoed to the browser.

Pay attention to the wizard's live hints:

- Database URI entered but can't connect: check the username/password and whether Atlas Network Access allows your IP (`0.0.0.0/0` is simplest).
- `RP_ID` doesn't match the current domain: the browser will reject Passkey registration; the wizard tells you what to enter.
- `ORIGIN` doesn't match the current domain: confirmation email links would point elsewhere; the wizard shows the correct value.

### Step 5: Download .env and import into Vercel

Once all required fields are filled, click **Generate .env file**. The app will:

- generate two secrets on the spot (`AUTH_SECRET` session key and `RECOVERY_TOKEN` emergency key), writing them **only** into the downloaded file — never shown on the page or written to disk on the server;
- bundle your config and the secrets into a `.env` file and trigger a browser download.

**Keep both secrets safe**, especially `RECOVERY_TOKEN` — it's your only way back in if you lose both sign-in keys.

Then import the downloaded `.env` into Vercel:

1. Go to **Settings → Environment Variables**.
2. Find the import / "Upload .env" entry (Vercel supports dragging a `.env` file in for bulk import).
3. Confirm all variables are present and their scope includes **Production**.
4. Trigger a **redeploy** (changing an env var usually prompts Redeploy; otherwise deploy manually) and wait for it to finish.

> If Vercel's UI has no bulk import, add each `KEY=VALUE` line from `.env` manually as an environment variable — same result.

### Step 6: Come back and click "Check configuration & finish setup"

After redeployment, refresh `/setup` on your domain and click **Check configuration & finish setup**.

This step reads the **config actually active on the server**, not the draft in your browser's input boxes. If something is still missing, it lists what's needed — save `.env`, redeploy, and try again.

Once the check passes, the page redirects to the sign-in page for first-time login — continue with [part 3](03-first-login-and-settings.md).

## Route B: Deploy locally or on your own server

For those with a server who want full control over the environment. Requires Node.js 20.9 or newer.

### Step 1: Get the program

```bash
git clone https://github.com/insapp-dev/inslog.git
cd inslog
npm install
npm run build
```

You can also install via the npm package instead of cloning, but cloning is usually the most straightforward for self-hosting.

### Step 2: Start it and open the setup wizard

```bash
npm run start
```

Open `http://your-server:3000` in a browser (`http://localhost:3000` locally) and go to `/setup`.

### Step 3: Fill in config and generate .env

Same as Route A Step 4: enter the database connection, database name, domain, mail provider, and storage option.

For local development, `RP_ID` and `ORIGIN` can be left blank and inferred from localhost; for a public site, always set them to your real domain.

### Step 4: Save .env and restart the service

After clicking **Generate .env file** and downloading it, save it to the **project root** (same directory as `package.json`) under the filename `.env`.

```bash
# .env must not be committed to Git — it's already in .gitignore
ls -la .env
```

Then restart the service:

```bash
# Stop the earlier npm run start (Ctrl+C) first, then start again
npm run start
```

> For a public server you'll typically want `pm2` or `systemd` to keep the service running, plus a reverse proxy and HTTPS. Do this however you're used to on your server.

### Step 5: Come back and click "Check configuration & finish setup"

Refresh `/setup` and click **Check configuration & finish setup**. On success it redirects to the sign-in page; continue with [part 3](03-first-login-and-settings.md).

## Things to remember on both routes

- **The app will never write server environment variables for you.** It only generates `.env` content for you to download; saving and importing are your job. That's a security design, not an inconvenience.
- **Changes to `.env` require a restart or redeploy** to take effect. Without restarting, "Check configuration" will still report missing items.
- **`.env` is a secret.** Don't commit it to Git, post it in chats, or take screenshots of it. It contains your database password and sign-in keys.
- **You can delete `RECOVERY_TOKEN` after use.** Once you've bound Passkey and TOTP following [part 3](03-first-login-and-settings.md), remove the `RECOVERY_TOKEN` line from your server `.env` or Vercel env vars and restart/redeploy. Leaving it in place causes no error — it just keeps an emergency key around.
- **There is no "reset" flow.** To change config after setup, either edit `.env` and redeploy, or (for already-configured service credentials) run the setup wizard again.

## First thing after going live

Once deployed and the configuration check passes, you'll land on the sign-in page with no sign-in method yet. [Part 3](03-first-login-and-settings.md) walks you through signing in with `RECOVERY_TOKEN` and binding Passkey and TOTP.
