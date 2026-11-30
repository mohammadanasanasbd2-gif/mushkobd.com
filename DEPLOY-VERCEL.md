# Deploy Mushko BD on Vercel (free Hobby plan, free *.vercel.app address)

This deploys the **static shop** (public/ folder). Vercel gives HTTPS automatically. Nothing here costs money; do NOT add a domain, upgrade to Pro, or add a card.

## Steps (about 10 minutes)
1. Create a free GitHub account (github.com) and a new **private** repository, e.g. `mushko-bd`.
2. Upload the contents of this project folder to it (GitHub → "Add file → Upload files"). Do NOT upload `.env` or `data/db.json`.
3. Create a free Vercel account at vercel.com → choose the **Hobby** plan → "Continue with GitHub".
4. "Add New → Project" → import the `mushko-bd` repository. Leave all settings as they are (`vercel.json` already sets output folder `public`, no build). Project name: type `mushkobd` — your address becomes `https://mushkobd.vercel.app` if that name is free (otherwise Vercel suggests a variant such as `mushkobd-xyz.vercel.app`).
5. Click **Deploy**. Vercel shows the public URL when it finishes. HTTPS is automatic.
6. Later: Project → Settings → Domains lets you add a custom domain without changing any code.

## Important limitation (read this)
Vercel hosts only the static pages here. The Node server (`server/`) cannot store orders, accounts or admin data on Vercel (its file system is temporary). So on Vercel:
- **Works:** home, shop, search, product pages, cart, learning pages, Bangla/English, dark/light mode, contact page, social links, WhatsApp/Call buttons on product pages.
- **Does NOT work:** Confirm Order (the site clearly says "Order system is offline" and saves nothing), customer accounts, order tracking, Admin Dashboard, email/WhatsApp order notifications.
Product changes while on Vercel = edit `public/js/data/products.js`, commit, Vercel redeploys.

To get orders working you need the backend on a host with persistent storage or a database. Free options exist (e.g. a free database + serverless functions), but they need setup and a code change; the current JSON-file database is not suitable for Vercel.
