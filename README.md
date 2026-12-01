# Glow Salon – Next.js 14

## Run
```bash
npm install
npm run dev      # http://localhost:3000
```
`.env.local` is included with working defaults. Restart `npm run dev` after editing it.

## Logins
| Role | How | Credentials |
|---|---|---|
| Admin | /login → **Admin** tab | `admin@glow.com` / `admin123` (change in `.env.local`) |
| Customer | /login → **Register** tab, then Login | any email + password you choose |
| Customer | **Continue with Google** | needs the Google setup below |

## Google login setup (why the button does nothing until you do this)
1. https://console.cloud.google.com → APIs & Services → Credentials → Create OAuth client ID (Web application)
2. Authorized JavaScript origin: `http://localhost:3000`
3. Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
4. Put the Client ID and Secret into `.env.local` (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`), restart the server.
(While the app is in "Testing" mode on Google, add your Gmail under OAuth consent screen → Test users.)

## Features
- Register / Login / Admin / Google sign-in, hashed passwords
- Booking with live slot availability, member discounts and promo codes (prices calculated on the server)
- Membership plans, reward points (credited when the visit is marked Completed), tiers, redeemable reward codes
- **Ratings & reviews:** after a Completed visit a customer can rate the stylist (1-5, editable). Every average, star display, review count and the home-page stat recalculates live everywhere. Admin can delete reviews.
- Stylist profile pages with rating breakdown and reviews
- Admin panel: bookings (change status), reviews, customers, analytics
- Customer dashboard: bookings, cancel, rewards, plans, profile, password change

## Try the full flow
1. Register a customer → book a service
2. Log in as admin → Bookings → set status **Completed**
3. Back as the customer → Bookings → ⭐ Rate (or the stylist page) → submit
4. Home, Stylists and Admin all show the new average immediately

## Notes
Data lives in `data/*.json` (users, bookings, reviews). This works locally only; use a real database (Postgres/MongoDB) before deploying to Vercel.

## Deploy to Vercel
1. Create a free MongoDB Atlas cluster, a database user, and allow network access `0.0.0.0/0`. Copy the connection string.
2. Push this project to GitHub (`.env.local` and `node_modules` are git-ignored).
3. Import the repo on vercel.com and add environment variables:
   `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `MONGODB_URI`, `MONGODB_DB`
4. In Google Cloud add your Vercel URL to Authorized JavaScript origins and `https://YOUR-SITE.vercel.app/api/auth/callback/google` to Authorized redirect URIs.
