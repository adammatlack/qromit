# Qromit — Production Setup Guide

## Stack
- **Next.js 14** — Frontend + API routes
- **Supabase** — Database + Authentication
- **Stripe** — Payments
- **Vercel** — Hosting (recommended) or Hostinger

---

## Step 1 — Supabase Setup

1. Go to https://supabase.com and create a new project
2. Go to **SQL Editor** and paste + run the contents of `supabase/schema.sql`
3. Go to **Settings → API** and copy:
   - Project URL
   - `anon` public key
   - `service_role` secret key

---

## Step 2 — Stripe Setup

1. Go to https://stripe.com and create an account
2. Go to **Products** and create two products:
   - **Qromit Pro** — $5/month recurring → copy the Price ID
   - **Qromit Unlimited** — $200/year recurring → copy the Price ID
3. Go to **Developers → API Keys** and copy your secret + publishable keys
4. Set up a webhook:
   - Endpoint: `https://yourdomain.com/api/stripe/webhook`
   - Events to listen for:
     - `checkout.session.completed`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
   - Copy the webhook signing secret

---

## Step 3 — Environment Variables

Copy `.env.local.example` to `.env.local` and fill in all values:

```bash
cp .env.local.example .env.local
```

---

## Step 4 — Add Your Logo

Copy your logo file into the `/public` folder:
```
public/logo-wide.png   ← the wide horizontal logo
```

---

## Step 5 — Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

---

## Step 6 — Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to https://vercel.com → Import your repo
3. Add all environment variables from `.env.local`
4. Deploy — Vercel handles everything automatically

### Point your Hostinger domain to Vercel:
1. In Vercel: **Settings → Domains** → Add `qromit.com`
2. In Hostinger: Go to DNS settings and add:
   - `A` record → `76.76.21.21` (Vercel's IP)
   - `CNAME` record: `www` → `cname.vercel-dns.com`

---

## Step 7 — Deploy to Hostinger (Alternative)

If you want to host entirely on Hostinger:

1. In Hostinger: Enable **Node.js** for your hosting plan
2. Build the app: `npm run build`
3. Upload the `.next` folder, `package.json`, and `public` folder
4. Set Node.js start command to: `node_modules/.bin/next start`
5. Add environment variables in Hostinger's Node.js settings

---

## Project Structure

```
src/
  app/
    page.tsx                    # Root — redirects to /dashboard or /auth/login
    layout.tsx                  # Root layout
    globals.css                 # Global styles
    auth/
      login/page.tsx            # Login page
      signup/page.tsx           # Signup page
    dashboard/
      page.tsx                  # Dashboard (server component)
      DashboardClient.tsx       # Dashboard UI (client component)
    plans/
      page.tsx                  # Plans page
      PlansClient.tsx           # Plans UI with Stripe checkout
    settings/
      page.tsx                  # Settings page
    r/
      [slug]/page.tsx           # QR redirect handler ← core feature
    api/
      auth/signout/route.ts     # Sign out
      qr/route.ts               # Create + list QR codes
      qr/[id]/route.ts          # Update + delete QR codes
      stripe/checkout/route.ts  # Create Stripe checkout session
      stripe/webhook/route.ts   # Handle Stripe webhook events
  lib/
    supabase/
      client.ts                 # Browser Supabase client
      server.ts                 # Server Supabase client
    stripe.ts                   # Stripe client + plan config
    qr.ts                       # QR code generation utilities
  middleware.ts                 # Auth route protection
supabase/
  schema.sql                    # Full database schema — run in Supabase SQL editor
```

---

## How the QR Redirect Works

1. User creates a QR code → gets a short slug like `abc12345`
2. QR code encodes the URL: `https://qromit.com/r/abc12345`
3. Someone scans the QR code → hits `/r/abc12345`
4. Server looks up the slug in the database
5. Increments scan count atomically
6. Logs the scan event (device type, timestamp)
7. Redirects to the destination URL
8. Total time: ~50ms

---

## Stripe Test Mode

Use test card `4242 4242 4242 4242` (any future expiry, any CVC) to test payments without real charges. Switch to live keys when ready to launch.
