# Sultanzada Tower — Customer Portal

A website where Sultanzada Tower customers sign in and see their apartment, what they have paid, what is left, their next installment, receipts and the construction progress. It also has an **Admin** page where the owner changes the brand name, pictures, address and map, buildings, floors, apartments, floor plans, customers, contracts, payments and construction updates.

Live site: <https://hashmatullahzaher.github.io/sultanzada-tower-portal/>

## How it works

| Part | Where |
| --- | --- |
| Website | GitHub Pages, rebuilt automatically on every push to `main` (`.github/workflows/deploy.yml`) |
| Accounts, data and pictures | [Supabase](https://supabase.com) (free plan is enough) |

Without a Supabase connection the site runs as a **demo** with sample data: every button works, and nothing is saved.

## Who sees what

- **Admin**: everything. Edits save automatically; the small pill in the corner shows *Saving / Saved*.
- **Customer**: signs in with the email that the admin put on their customer record and sees **only their own** apartment, contract and payments. A customer must confirm their email before their record opens.
- **Visitor, not signed in**: the sign-in page, and the demo buttons if *Show “Try the demo” buttons* is on (Admin → Brand & wording).

## One-time setup (about 15 minutes)

1. **Create a Supabase project.** At supabase.com create a free account and a new project (pick a region close to Afghanistan, for example Frankfurt).
2. **Create the tables.** In the project open *SQL Editor → New query*, paste the whole of [`supabase/setup.sql`](supabase/setup.sql) and press *Run*.
3. **Set the website address.** In *Authentication → URL Configuration* set **Site URL** to `https://hashmatullahzaher.github.io/sultanzada-tower-portal/` and add the same address under **Redirect URLs**. Leave *Confirm email* switched on (*Authentication → Providers → Email*).
4. **Connect the website.** In *Project Settings → API* copy the **Project URL** and the **anon public** key. In GitHub open this repository → *Settings → Secrets and variables → Actions → Variables* and add:
   - `VITE_SUPABASE_URL` = the Project URL
   - `VITE_SUPABASE_ANON_KEY` = the anon public key

   Then *Actions → Deploy to GitHub Pages → Run workflow*. (The anon key is meant to be public; the access rules in `setup.sql` protect the data. Never use the `service_role` key here.)
5. **Make yourself admin.** On the live site choose *Create account*, use your own email and confirm it. Back in the Supabase SQL Editor run the last statement of `setup.sql` with your email filled in. Sign in again: you are now admin.
6. **Save the starting content.** In Admin → *Setup & access* press **Save starting content**. This stores the Sultanzada brand and the sample building as your live content. Then replace the sample apartments and customers with real ones.

## Adding a customer

1. Admin → *Customers & payments* → *Customers* → *Add*. Fill in their details and their **sign-in email**.
2. Open the customer, add their contract (apartment, price, down payment, number of installments) and press *Save schedule*.
3. Send them the site link. They choose *Create account* with that same email, confirm it, and see their portal.
4. Every time the office receives money, use *Record payment*; the customer sees the new receipt and balance next time they open the portal.

## Running it on your computer

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

To use your Supabase project locally, copy `.env.example` to `.env.local` and fill in the two values.

## Pictures to replace

The pictures in `public/sultanzada/` were cut from the poster images and are low resolution, and the logo is a rough cut-out. Upload sharper versions in Admin → *Pictures*; floor plans go in Admin → *Apartments & plans → Floor plans*.
