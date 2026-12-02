# Agrova Farms

A full-stack website for a mixed farm in Nigeria: poultry, cattle, goats, fish, eggs and crops. Customers shop the farm's produce, check out with their delivery location on a map, and track the delivery live. The farm runs everything from an admin dashboard.

> Agrova is a concept brand built as a portfolio project. Prices, stats and the farm location are placeholders.

<p>
  <img src="docs/screenshots/home.jpg" width="190" alt="Home page" />
  <img src="docs/screenshots/shop.jpg" width="190" alt="Shop" />
  <img src="docs/screenshots/checkout.jpg" width="190" alt="Checkout" />
  <img src="docs/screenshots/tracking.jpg" width="190" alt="Delivery tracking" />
</p>

## Features

**Shopping**
- Animated splash screen and a drifting, tilted photo wall on the home page
- Shop by category with quick-add buttons, a sticky cart bar and live stock ("Only 3 left", "Sold out")
- Buttons that shrink into a loading spinner when pressed

**Accounts**
- Sign up / sign in with secure cookies (JWT), show/hide password
- Forgot password with emailed reset links (Resend)
- Profile with a photo taken from the camera or gallery, resized in the browser before upload
- Saved delivery addresses

**Delivery**
- Pick your location on a map: GPS, street search (OpenStreetMap) or drag the pin
- Delivery fee and arrival time worked out from the distance to the farm
- Checkout with pay-on-delivery (cash or transfer)
- Live tracking page with route, rider position, countdown and status timeline

**Farm pages**
- Farm visit booking (family, school and buyer tours) with day and time slots
- Invest & partner page with an inquiry form
- About and Contact pages with a map

**Admin dashboard** (`/admin`)
- Overview of today's orders, sales, pending visits and low stock
- Move orders through Confirmed → Packed → On the way → Delivered, mark them paid, or cancel (stock goes back automatically)
- Edit prices, stock and visibility, and add new products
- Manage visit bookings and partner/contact messages

<img src="docs/screenshots/admin.jpg" width="780" alt="Admin dashboard" />

## Tech stack

- **Next.js 16** (App Router, Cache Components) and **React 19**
- **Tailwind CSS 4** and **Motion** for animation
- **MongoDB Atlas** with **Mongoose**
- **jose** (JWT) and **bcryptjs** for auth
- **Leaflet** with OpenStreetMap for maps
- **Resend** for email
- Deployed on **Vercel**

## Getting started

```bash
git clone https://github.com/Bacay01/agrova-farm.git
cd agrova-farm
npm install
cp .env.example .env.local   # then fill in your values
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | What it's for |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random string used to sign login sessions |
| `ADMIN_EMAILS` | Comma-separated emails that can open `/admin` |
| `ORDER_DEMO_MODE` | `true` moves orders through each status automatically (for demos) |
| `RESEND_API_KEY`, `MAIL_FROM` | Sends password-reset emails. Without them, the link is printed in the terminal |
| `APP_URL` | The live site address, used in email links |

The product catalogue is copied into MongoDB on first run. After that, prices and stock are managed from the admin dashboard.

## Project structure

```
src/
  app/            pages and API routes (shop, checkout, orders, visits, admin…)
  components/     UI grouped by feature (home, shop, orders, location, admin…)
  config/         site details, delivery fees, visit schedule
  lib/            database, auth, products, delivery maths, email
  models/         Mongoose models: User, Product, Order, VisitBooking, Inquiry
public/images/    photos (see public/images/credits.txt)
```

## Photo credits

Photos are from Pexels and Wikimedia Commons. Licences and authors are listed in [`public/images/credits.txt`](public/images/credits.txt).

## Author

Built by **Samuel "Bacay" Bakare**, full-stack developer, Ibadan, Nigeria. [GitHub @Bacay01](https://github.com/Bacay01)
