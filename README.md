# 🏜️ DuneTrip — Ride • Stay • Explore Dubai

> Pre-scheduled luxury airport transfers + hotel & attraction discovery for Dubai

---

## Quick Start

```bash
# 1. Clone / extract
cd dunetrip-frontend

# 2. Configure web app environment
cp .env.example .env
# Edit .env — fill in MONGODB_URI, NEXTAUTH_SECRET, OPENAI_API_KEY, Cloudinary

# 3. Configure admin panel (needs its own NEXTAUTH_URL on port 3001)
cp apps/admin/.env.local.example apps/admin/.env.local
# Edit apps/admin/.env.local — set NEXTAUTH_SECRET to same value as root .env

# 4. Install dependencies
npm install

# 5. Seed the database
npm run seed

# 6. Start development servers
npm run dev:web    # → http://localhost:3000
npm run dev:admin  # → http://localhost:3001

# Or run both with Turbo
npm run dev
```

**Default admin login:** `admin@dunetrip.ae` / `Admin@DuneTrip2025`

---

## Environment Variables

```env
# Required
MONGODB_URI=mongodb://localhost:27017/dunetrip
NEXTAUTH_SECRET=<run: openssl rand -base64 32>
NEXTAUTH_URL=http://localhost:3000

# AI Trip Planner
OPENAI_API_KEY=sk-...

# Image uploads (get free account at cloudinary.com)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-key
CLOUDINARY_API_SECRET=your-secret
NEXT_PUBLIC_CLOUDINARY_CLOUD=your-cloud-name
NEXT_PUBLIC_CLOUDINARY_PRESET=dunetrip

# Map previews (optional – get key at console.cloud.google.com)
NEXT_PUBLIC_GOOGLE_MAPS_KEY=AIzaSy...

# URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_WEB_URL=http://localhost:3000
NEXT_PUBLIC_ADMIN_URL=http://localhost:3001
```

### Getting a NEXTAUTH_SECRET
```bash
openssl rand -base64 32
```

### Cloudinary setup
1. Create free account at [cloudinary.com](https://cloudinary.com)
2. Go to Settings → Upload → Add upload preset
3. Set preset name to `dunetrip`, mode = **Unsigned**
4. Copy cloud name into env vars

---

## Project Structure

```
dunetrip-frontend/
├── apps/
│   ├── web/          Next.js 14 frontend (port 3000)
│   └── admin/        Next.js 14 admin panel (port 3001)
├── packages/
│   ├── ui/           Shared React components
│   └── types/        Shared TypeScript interfaces
├── scripts/
│   └── seed.ts       Database seeding script
├── package.json      Workspace root (npm workspaces + Turbo)
└── .env.example      Environment template
```

---

## Architecture

### Web App (`apps/web`)

```
app/
├── page.tsx                    Homepage (hero, hotels, attractions, features)
├── layout.tsx                  Root layout (Navbar, Footer, Providers)
├── login/page.tsx
├── register/page.tsx
├── hotels/
│   ├── page.tsx                Hotels grid with search/filter
│   └── [slug]/page.tsx         Hotel detail with booking CTA
├── attractions/
│   ├── page.tsx                Attractions grid with category filters
│   └── [slug]/page.tsx         Attraction detail
├── transfers/
│   ├── book/page.tsx           4-step booking form
│   └── [id]/page.tsx           Booking detail + cancel
├── trip-planner/page.tsx       AI itinerary generator
├── dashboard/
│   ├── page.tsx                User dashboard + stats
│   ├── bookings/page.tsx       Transfer history
│   └── profile/page.tsx        Profile + password change
└── api/                        REST API routes
    ├── auth/                   NextAuth + register
    ├── hotels/                 List + detail
    ├── attractions/            List + detail
    ├── airports/               List + detail
    ├── ride-types/             List
    ├── transfers/              List, create, detail, cancel
    ├── transfers/estimate/     Price calculation
    ├── trip-planner/generate/  OpenAI itinerary
    ├── user/                   Profile, bookings, password
    └── admin/                  Admin CRUD for all entities
```

### Key Components

| Component | Description |
|-----------|-------------|
| `HeroSection` | Animated hero with transfer type selector |
| `TransferBookingForm` | 4-step form: Route → Schedule → Vehicle → Confirm |
| `FeaturedHotels` | Live API grid with cards |
| `FeaturedAttractions` | Live API grid with category badges |
| `Navbar` | Glass navbar with scroll effect + user menu |

---

## Database Models

| Model | Description |
|-------|-------------|
| `User` | Authentication + roles (user/admin) |
| `Airport` | Dubai, Sharjah, DWC airports |
| `Hotel` | Hotels with categories, amenities, location |
| `Attraction` | Attractions with categories, hours, fees |
| `RideType` | Vehicle types with pricing rules |
| `Vehicle` | Fleet (plate number, capacity, ride type) |
| `Driver` | Drivers linked to vehicles |
| `TransferBooking` | Bookings with 6-state machine + history |
| `Review` | Polymorphic reviews for drivers/hotels/attractions |

---

## Admin Panel (`apps/admin`)

The admin panel runs on port 3001 and proxies all `/api/*` calls to the web app on port 3000.

| Page | Features |
|------|----------|
| Dashboard | 10 live stats (transfers, revenue, users, drivers) |
| Transfers | Table view, status updates, driver assignment |
| Users | List, enable/disable, role change |
| Drivers | CRUD, verify/unverify |
| Hotels | Full CRUD + Cloudinary image upload |
| Attractions | Full CRUD + Cloudinary image upload |
| Vehicles | Fleet management CRUD |

---

## Pricing Logic

Transfer prices are calculated by `services/priceService.ts`:

```
Total = basePrice + distanceCharge + airportSurcharge? + nightSurcharge?

distanceCharge = max(0, distanceKm - 5) × pricePerKm
airportSurcharge = applied when pickup or destination is an airport
nightSurcharge = applied for pickups between 10 PM and 6 AM

Total = max(calculated, minimumPrice)
```

Booking rules:
- Minimum 2 hours advance booking
- Cancellation allowed up to 1 hour before pickup

---

## Design System

**Colors:** Navy `#0a1628` · Gold `#c9a84c` · Sand `#f0e6d0`

**Fonts:**
- Display: Cormorant Garamond (serif, luxury feel)
- Body: DM Sans (clean, readable)

**Key CSS classes** (in `globals.css`):
- `.glass` — frosted glass card with gold border
- `.btn-gold` — primary gold button
- `.btn-ghost` — ghost button with gold hover
- `.text-gold-gradient` — gold shimmer text
- `.skeleton` — loading skeleton animation

---

## API Reference

### Public endpoints (no auth)
```
GET  /api/hotels?search=&category=&stars=&page=
GET  /api/hotels/:slug
GET  /api/attractions?search=&category=&page=
GET  /api/attractions/:slug
GET  /api/airports
GET  /api/airports/:id
GET  /api/ride-types
POST /api/transfers/estimate
POST /api/trip-planner/generate
POST /api/auth/register
```

### Protected (user auth)
```
GET  /api/transfers
POST /api/transfers
GET  /api/transfers/:id
PATCH /api/transfers/:id   (cancel)
GET  /api/user/profile
PUT  /api/user/profile
GET  /api/user/bookings
POST /api/user/change-password
```

### Admin only
```
GET  /api/admin/stats
GET/PATCH/DELETE /api/admin/users/:id
GET/PATCH /api/admin/transfers/:id
GET/POST/PUT/DELETE /api/admin/hotels/:id
GET/POST/PUT/DELETE /api/admin/attractions/:id
GET/POST/PATCH/DELETE /api/admin/drivers/:id
GET/POST/PATCH/DELETE /api/admin/vehicles/:id
```

---

## Seed Data

Running `npm run seed` creates:
- **3 airports:** DXB, DWC, SHJ
- **5 ride types:** Economy Sedan, Business Sedan, Luxury SUV, Premium Limousine, Minibus
- **8 hotels:** Burj Al Arab, Atlantis, Armani, Address Boulevard, JW Marriott, Rove, One&Only, ibis
- **8 attractions:** Burj Khalifa, Dubai Mall, Dubai Frame, Palm Jumeirah, Dubai Creek, Desert Safari, Global Village, Museum of the Future
- **1 admin user:** `admin@dunetrip.ae` / `Admin@DuneTrip2025`

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | MongoDB via Mongoose |
| Auth | NextAuth v4 (JWT + CredentialsProvider) |
| Validation | Zod |
| AI | OpenAI GPT-4o-mini |
| Images | Cloudinary |
| Monorepo | npm workspaces + Turborepo |
| Maps | Google Maps Embed API |

---

## Production Deployment

1. Set `NEXTAUTH_URL` to your production domain
2. Use MongoDB Atlas for the database
3. Deploy both `apps/web` and `apps/admin` to Vercel (or any Node host)
4. Set `NEXT_PUBLIC_WEB_URL` in admin's env to point to production web URL

```bash
# Build both apps
npm run build
```
