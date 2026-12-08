# Bubble & Bloom

A complete gifting studio — premium storefront, customer accounts, and a secure studio admin for orders, inventory, billing and invoices.

Built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, **PostgreSQL** and **Prisma**.

---

## 1. What is included

### Storefront
- Editorial home page with featured collections, new arrivals and brand story.
- Shop with search, category filters, price ranges, sorting and pagination.
- Product pages with image gallery, options (select / personalisation), stock awareness and add-to-bag.
- Cart drawer and full cart page with quantity controls.
- Guest or signed-in checkout, saved addresses, delivery date, gift message, promo codes and payment method selection.
- Public order tracking at `/order/[token]`.
- About and contact pages; contact messages appear as admin enquiries.
- Fully responsive, keyboard accessible, with loading, empty and error states.

### Customer accounts
- Register / sign in with hashed passwords and HttpOnly cookie sessions.
- Account overview, order history and tracking, saved addresses, profile and password updates.
- In-app notifications for order updates, with mark-as-read.

### Studio admin (`/admin`)
- Secure staff-only sign in, separate from customer sessions.
- Dashboard: revenue, orders, customers, low stock, 14-day revenue chart, recent orders and enquiries.
- Orders: filter by status/payment, search, detail view, status timeline, stock-aware status changes, payment status, internal notes and WhatsApp status sharing.
- Products: create/edit, image upload or URL, options, pricing, stock, category, featured/new flags, archive instead of delete when order history exists.
- Categories: create/edit/delete with images, ordering and visibility.
- Inventory: stock by product, low/out-of-stock states, manual adjustments with movement history.
- Customers: search, guest vs registered, lifetime value, detail view, order/invoice history, manual customer creation and editing.
- Billing & invoices: manual bills or invoices from orders, customer selection, custom items, discounts, delivery, tax, payment method and amount paid.
- Invoice detail with printable A4 / thermal receipt views, PDF download, public share link, and audit snapshots of every edit.
- Settings: logo upload, brand/business details, social links, currency, delivery fees, free-delivery threshold, tax rate, payment methods, invoice footer, bank details, low-stock threshold, stock policy and seasonal storefront window.

### Security
- bcrypt password hashing (cost 12).
- Database-backed sessions with SHA-256 hashed tokens.
- Separate `bb_session` (customer) and `bb_admin` (admin) cookies; HttpOnly, SameSite=Lax, Secure automatically on HTTPS/Vercel (override with `COOKIE_SECURE`).
- Role checks on every admin page and admin API route, plus a middleware cookie gate for `/admin/*`.
- Authentication always uses PostgreSQL. The in-memory demo store is disabled unless `BB_ALLOW_MOCK=1` is explicitly set in development; it is never used in production.
- Same-origin checks on cookie-authenticated mutations.
- Zod validation on every write endpoint.
- Login throttling (in-memory) for customer and admin sign-in.
- No secrets in client bundles.

---

## 2. Requirements

- Node.js 20+ (tested on Node 24)
- PostgreSQL 14+ (tested on PostgreSQL 17)
- npm

---

## 3. Setup

```bash
cd bubble-and-bloom
npm install
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/bubble_bloom?schema=public"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"

ADMIN_EMAIL="admin@bubbleandbloom.lk"
ADMIN_PASSWORD="Admin@12345"
SEED_CUSTOMER_PASSWORD="Customer@123"
```

Create the database if needed:

```bash
createdb bubble_bloom
```

Apply the schema. For a fresh database use the included migration:

```bash
npm run db:migrate
```

For quick local iteration you can instead run:

```bash
npm run db:push
```

> If the database was created earlier with `db push` and has no migration
> history, baseline the initial migration once, then deploy the rest:
>
> ```bash
> npx prisma migrate resolve --applied 20261207000000_init
> npm run db:migrate
> ```

Seed the catalogue, settings, demo orders, invoices and users:

```bash
npm run db:seed
```

> The seed script clears existing catalogue/order data before inserting demo data. Do not run it against production data.

Start the app:

```bash
npm run dev
```

Open <http://localhost:3000>. Admin is at <http://localhost:3000/admin/login>.

If port 3000 is already in use, run with another port and update
`NEXT_PUBLIC_SITE_URL` to match:

```bash
PORT=3100 npm run dev
```

The `dev` and `start` scripts read `PORT`; you can also put `PORT=3100` in
`.env`. Always use the same origin in `NEXT_PUBLIC_SITE_URL` as the URL you
open in the browser.

Production:

```bash
npm run build
npm start
```

### Seeded accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@bubbleandbloom.lk` | `Admin@12345` |
| Customer | `amara@example.com` | `Customer@123` |

Change these before deploying. The admin password is read from `ADMIN_PASSWORD` when seeding.

If the admin account already exists but you are unsure which password hash is
stored, update it in place without deleting any users:

```bash
npm run admin:sync
```

This command reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the environment and
only updates that account (it refuses to change a customer account into an
admin). It never prints the password or hash.

### Smoke test

With the server running:

```bash
SMOKE_BASE_URL=http://localhost:3000 node scripts/smoke.mjs
```

The script covers storefront pages, admin auth, product/category/customer/invoice CRUD, image upload, invoice public/print views, guest checkout, stock deduction policy, cancellation restock, customer registration/profile/addresses, contact notifications, settings persistence and access control.

---

## 4. Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string. |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public origin used in invoice and tracking links. Use an `https://` URL in production to enable Secure cookies. |
| `ADMIN_EMAIL` | Seed only | Email for the seeded admin. |
| `ADMIN_PASSWORD` | Seed only | Password for the seeded admin. |
| `SEED_CUSTOMER_PASSWORD` | Seed only | Password for the demo customer. |
| `PORT` | No | Port for `npm run dev` / `npm start` (defaults to 3000). |
| `COOKIE_SECURE` | No | `true`/`false` override for Secure session cookies. |
| `BB_ALLOW_MOCK` | No | `1` enables the in-memory demo store in development only. Never set in production. |

---

## 5. Project structure

```
prisma/
  schema.prisma          Data model and enums
  seed.ts                Demo catalogue, orders, invoices, settings, users
  migrations/            Initial PostgreSQL migration
scripts/
  smoke.mjs              End-to-end smoke test
src/
  app/
    (site)/              Storefront, cart, checkout, account, about, contact
    account/(protected)/ Guarded customer pages
    admin/               Admin login, panel, print view
    api/                 Auth, checkout, account and admin APIs
    invoice/[token]/     Public secure invoice view
    order/[token]/       Public order tracking
    uploads/[...path]/   Runtime file serving for admin uploads
  components/            Storefront, account, admin and invoice components
  lib/                   Auth, settings, orders, invoices, validation, money, phone
public/images/           Curated storefront imagery
public/uploads/          Runtime image uploads (created on demand)
```

---

## 6. Key behaviour

### Money
All prices are stored as **integer cents (LKR)**. The UI formats them as `Rs 8,500` via `Intl.NumberFormat`. Admin inputs accept rupees and convert to cents.

### Stock policy
Configurable in **Admin → Settings**:

- **Deduct when an order is confirmed** (default) — stock is checked at checkout, deducted on confirmation, returned if cancelled.
- **Deduct when an order is placed** — stock is deducted during checkout.

Every change is written to `StockMovement` for audit.

### Order statuses
Pending → Confirmed → Preparing → Ready for delivery → Dispatched → Delivered, plus Cancelled. Each change appends to the order timeline with an optional note and the admin name.

### Invoices
- Unique numbers: `BB-INV-YYYY-NNNN`.
- Public, unguessable token URL: `/invoice/[token]`.
- A4 and 80mm receipt layouts.
- Print styles hide dashboard chrome.
- PDF download is generated in the browser with jsPDF.
- Every edit stores the previous invoice as an `InvoiceRevision` snapshot.
- WhatsApp sharing opens `wa.me` with a pre-written message and the invoice link. **Nothing is sent automatically**; the admin must press send in WhatsApp.

### WhatsApp numbers
Sri Lankan mobile numbers are normalised to `94XXXXXXXXX` before creating a `wa.me` link. Invalid numbers disable sharing with a clear message.

---

## 7. Customisation

- **Logo** — upload in Admin → Settings. Until a logo is set, the storefront and invoices use a text wordmark.
- **Brand colours and typography** — `tailwind.config.ts` and `src/app/globals.css`.
- **Seasonal styling** — Admin → Settings → Seasonal storefront. Enable/disable the theme, choose the active window (`MM-DD`, may cross New Year) and edit the greeting and cut-off note. Decorations are storefront-only, respect `prefers-reduced-motion`, and never appear in the admin panel or printed invoices. The `seasonalTheme` field is structured so future campaigns can be added alongside `christmas`.
- **Business details, socials, delivery, tax, payment methods, invoice footer** — Admin → Settings.
- **Categories** — seeded with the ten requested collections; manage them in Admin → Categories.
- **Images** — seeded images live in `public/images`. New uploads go to `public/uploads`.

---

## 8. Limitations / notes

- No payment gateway is connected. Payment methods are recorded for manual reconciliation (cash, bank transfer, card on delivery).
- Email and SMS are not sent. Order and enquiry notifications are in-app; WhatsApp sharing opens a pre-filled chat for a human to send.
- Login throttling is in-memory and resets on restart. Use a shared store (Redis) for multi-instance deployments.
- Uploaded images are stored on local disk. Use object storage (S3/R2) for serverless or multi-instance hosting.
- The seeded catalogue, orders and invoices are demo data; re-run `npm run db:seed` to reset locally.
- The invoice PDF is generated client-side; it matches the on-screen invoice but is not a server-side signed PDF.
- The public invoice link is bearer-style: anyone with the token can view that invoice. Treat links as private.
- Admin roles are limited to `ADMIN` and `CUSTOMER`; there is no granular staff permission system yet.

---

## 9. Useful commands

```bash
npm run dev          # development server
npm run build        # production build
npm start            # production server
npm run db:push      # sync schema without migrations
npm run db:seed      # reseed demo data
npm run db:studio    # Prisma Studio
npm run smoke        # smoke test (server must be running)
```
