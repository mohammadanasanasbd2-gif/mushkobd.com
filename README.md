# Mushko BD — Mushroom Agro Farm (Shop + Learning platform)

Website + small Node.js backend. **No `npm install` needed** — the server uses only Node's built-in modules (Node 18+).

## 1. Run it (5 minutes)
```bash
cd mushko-bd
cp .env.example .env        # then open .env and set ADMIN_PASSWORD (long, private)
node server/index.js        # or: npm start
```
Open **http://localhost:3000** (shop) and **http://localhost:3000/#admin** (admin).
If you skip ADMIN_PASSWORD, a random admin password is printed once in the console on first run.
The database file `data/db.json` is created on first run from the data in `public/js/data/`.

## 2. Folder map — what to edit
| I want to change… | Edit |
|---|---|
| Brand name, tagline, **logo path, hero image, colors** | `public/js/config/brand.js` |
| **Email, phone, WhatsApp number, Facebook, YouTube**, address (used everywhere incl. server notifications) | `public/js/config/contact.js` — the only place |
| Menu items | `public/js/config/navigation.js` |
| **Delivery charge** | `.env` (`DELIVERY_CHARGE`, `FREE_DELIVERY_OVER`) — server calculates the real total |
| Website text (English / Bangla) | `public/js/locales/en.js`, `bn.js` |
| Products, prices, images, categories | **Admin Dashboard** (saved in `data/db.json`). First-time seed: `public/js/data/products.js`, `categories.js` |
| Learning plans & prices | Admin → Plans (or `public/js/data/learningPlans.js` before first run) |
| Course structure (lessons, thumbnails, status) | `public/js/data/courses.js` |
| Look & feel | `public/css/styles.css` |
| Logo / hero / product image files | `public/assets/logo`, `hero`, `products` (upload from Admin → goes to `public/uploads`) |

Pages are in `public/js/pages/`, reusable parts in `public/js/components/`, API calls (orders, products, auth, WhatsApp) in `public/js/services/api.js`.
Important: after the first run the **database is the source of truth** for products/categories/plans. Editing `products.js` afterwards will NOT change a running shop — use Admin (or delete `data/db.json` to re-seed; this also deletes orders and customers!).

## 3. What is real and what is not
**Working (tested):** product listing, search, cart (persistent, survives language switch), Buy Now → checkout with validation, server-side price calculation (client prices are ignored), order saved with unique Order ID and status *Pending Confirmation*, confirmation screen, WhatsApp message prepared (customer must press Send in WhatsApp), order tracking (Order ID + phone), customer accounts (register/login, profile, saved addresses, order history), reviews with admin approval and "verified purchase" detection (a delivered order containing the product), Admin Dashboard (stats from real data, product add/edit/delete, image upload, categories, orders + status, plans, reviews, customers), English/Bangla.

**Not included / needs your action:**
- **Payments:** none. Orders are *requests*; nothing says "paid". bKash/Nagad/card need a payment gateway merchant account and API keys; add it in `server/index.js` (order creation) later.
- **Email / WhatsApp notifications:** the code is built and tested against fake servers, but **they only send after you add real credentials** (section 7). Until then the order is still saved and the status honestly shows "not configured".
- **Stock** is checked at order time but not reduced automatically — update stock in Admin after confirming orders.
- **Real product photos:** only the oyster-mushroom photo is real. Spawn/pickle/dried/powder/supplies use simple temporary illustrations in `public/assets/products/*.svg` — replace them with your photos (Admin → edit product → upload).
- **Prices** are sample prices (shown with `*`). Set real prices in Admin and untick "Price is a sample".
- **Learning:** plans and course *structure* only. No lessons, videos, enrollment or paid access exist yet.
- **Facebook URL**, payment-method logos, policy/support page texts are placeholders.
- **Logo:** the supplied logo is a raster image; the wordmark was cut out with a transparent background. If you have the original SVG, put it in `public/assets/logo/` and update `logo` in `brand.js`.
- **Database:** a JSON file is fine for a small shop. For growth, migrate using `database/schema.sql` and replace `server/store.js`.

## 3b. Light / Dark mode
Sun/moon switch in the header. First visit follows the device theme; the choice is then saved (`localStorage: mb_theme`). Dark colors are in `public/css/styles.css` (`:root[data-theme=dark]`). The logo sits on a white chip in dark mode so it is never recolored.

## 7. Order notifications — setup (important)
When a customer presses **Confirm Order** the server: validates → prices the order itself → saves it (status *Pending Confirmation*) → then tries to notify you. If a notification fails the order is **kept** and the failure is recorded (visible in Admin → Orders). Nothing is opened in WhatsApp and the customer is not redirected.
**Email (SMTP)** — in `.env` set `SMTP_HOST`, `SMTP_PORT` (587 = STARTTLS, 465 = SSL), `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`. For Gmail use an *App Password* (Google account → Security → 2-Step Verification → App passwords). The recipient is `email` in `contact.js` (override with `NOTIFY_EMAIL_TO`).
> ⚠ The email in `contact.js` is `mushkobd@gmai.com` exactly as supplied. `gmai.com` is a different domain from `gmail.com` — if this is a typo, fix it in `contact.js`, otherwise order emails will not reach you.
**WhatsApp Business Cloud API (Meta)** — requires a Meta developer app, a WhatsApp Business phone number and a token: set `WA_TOKEN`, `WA_PHONE_NUMBER_ID` (and `WA_TO` if different from `contact.js`). WhatsApp only lets a business start a conversation with an **approved message template**: create one in Meta Business Manager with body
`New order {{1}} from {{2}} ({{3}}). Items: {{4}}. Total: {{5}}. Address: {{6}}`
and set `WA_TEMPLATE_NAME` (+ `WA_TEMPLATE_LANG`). Without a template the server sends a plain text message, which Meta delivers only if you messaged that number in the last 24 hours. "sent" means the API accepted the message — not that it was read.
**Webhook** — `NOTIFY_WEBHOOK_URL` also receives each order as JSON (Zapier/Make/n8n).
Secrets live only in the server `.env`; they never reach the browser. Run `npm test` for the notification tests (fake SMTP + fake WhatsApp servers on localhost; nothing real is sent).
**Not tested live:** real SMTP providers (TLS/STARTTLS code paths), the real Meta API, and real message delivery — only protocol-level tests against local fakes.

## 4. Security notes
- Admin login is verified on the server; every `/api/admin/*` call requires a signed token (12 h). Login/register/tracking are rate limited.
- Passwords are hashed (scrypt). Set a strong `ADMIN_PASSWORD`; never commit `.env`.
- **Use HTTPS in production** (put the app behind Nginx/Caddy or a host that provides TLS). Without HTTPS passwords and tokens travel in plain text.
- Uploads: only real PNG/JPG/WEBP files (checked by content), max 4 MB.

## 5. Deploy
Any host that runs Node 18+ (VPS, Render, Railway, Fly.io…): upload the folder, set the `.env` values as environment variables, run `node server/index.js`, keep `data/` and `public/uploads/` on **persistent storage** and back them up.
Static hosting only (no Node)? The shop browsing/cart still works, but orders, accounts and admin do **not** — the site then clearly says the order system is offline.

## 6. Tests done before delivery
API: validation errors, server-side pricing (tampered price ignored), tracking with wrong phone rejected, admin routes without a token rejected (401), admin login, order status change, product create, image upload (non-image rejected), path traversal blocked, registration. Notifications (fake SMTP/WhatsApp): sent, not-configured and failed cases. Browser (Chromium, desktop 1366px and mobile 390px; light & dark; first visit with system dark theme; theme persists after reload; all pages in dark): no horizontal scroll, Buy Now → checkout → validation → order → confirmation, language switch keeps the cart, admin login and product creation visible in the shop. **Not tested:** real phones/Safari, a real WhatsApp send, payment, email.
