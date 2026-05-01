# DuneTrip — Architecture Overview

## System Diagram

```
┌─────────────────────────────────────────────────────┐
│                   CLIENT BROWSER                    │
│                                                     │
│   ┌──────────────────┐    ┌──────────────────────┐  │
│   │  Web App          │    │   Admin Panel        │  │
│   │  localhost:3000   │    │   localhost:3001     │  │
│   │  (Next.js 14)     │    │   (Next.js 14)       │  │
│   └────────┬─────────┘    └──────────┬───────────┘  │
└────────────┼──────────────────────────┼──────────────┘
             │ API calls                │ proxied via
             │ /api/*                   │ next.config rewrites
             ▼                          ▼
┌─────────────────────────────────────────────────────┐
│              WEB APP SERVER (port 3000)             │
│                                                     │
│  ┌─────────────┐  ┌──────────┐  ┌───────────────┐  │
│  │  API Routes  │  │ NextAuth │  │  Middleware   │  │
│  │  /api/**     │  │  /api/   │  │  dbConnect    │  │
│  │             │  │  auth/** │  │  errorHandler │  │
│  └──────┬──────┘  └──────────┘  │  withAuth     │  │
│         │                        └───────────────┘  │
│         │                                           │
│  ┌──────▼──────────────────────────────────────┐   │
│  │           MONGOOSE MODELS                   │   │
│  │  User · Airport · Hotel · Attraction        │   │
│  │  RideType · Vehicle · Driver                │   │
│  │  TransferBooking · Review                   │   │
│  └──────────────────────┬──────────────────────┘   │
└─────────────────────────┼───────────────────────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │      MongoDB          │
              │   (local or Atlas)    │
              └───────────────────────┘

External Services:
  OpenAI GPT-4o-mini  ← Trip Planner API route
  Cloudinary          ← Admin image uploads
  Google Maps Embed   ← Route preview in booking form
```

---

## Monorepo Structure

```
dunetrip/
├── apps/
│   ├── web/          Frontend + API server (Next.js, port 3000)
│   └── admin/        Admin panel (Next.js, port 3001)
│
├── packages/
│   ├── ui/           Shared React components
│   ├── types/        Shared TypeScript interfaces
│   └── config/       Shared Tailwind + TS config
│
├── models/           Mongoose model definitions (top-level mirror)
├── services/         Business logic services
├── validators/       Zod validation schemas
├── middleware/       Express-style middleware helpers
├── scripts/          Dev scripts (seed database)
└── docs/             Documentation
```

---

## Request Lifecycle

### Public API Request
```
Browser → Next.js Route Handler → dbConnect() → Mongoose → MongoDB
                                              ↘ Response helpers
```

### Authenticated API Request
```
Browser → Next.js Route Handler
        → getServerSession(authOptions)
        → [Throws UnauthorizedError if no session]
        → dbConnect()
        → Mongoose query
        → successResponse() / handleApiError()
```

### Admin API Request
```
Browser → Next.js Route Handler
        → getServerSession(authOptions)
        → [Check session.user.role === 'admin']
        → [Throws ForbiddenError if not admin]
        → dbConnect() → Mongoose → Response
```

---

## Authentication Flow

```
User enters credentials
       │
       ▼
POST /api/auth/signin (NextAuth CredentialsProvider)
       │
       ▼
User.findOne({ email }) + comparePassword (bcrypt)
       │
       ▼
JWT token issued { id, email, name, role }
       │
       ▼
Token stored in httpOnly cookie (next-auth session)
       │
       ▼
Client: useSession() hook provides session data
Server: getServerSession(authOptions) validates token
```

### Admin Auth (port 3001)
```
Admin enters credentials on localhost:3001/login
       │
       ▼
POST localhost:3001/api/auth/signin (Admin NextAuth)
       │
       ▼
Admin NextAuth → POST localhost:3000/api/auth/verify
                 (delegates DB check to web app)
       │
       ▼
Only users with role==='admin' receive a session
       │
       ▼
Admin middleware.ts enforces admin role on all routes
```

---

## Booking Flow

```
Step 1 — Route Selection
  User selects: transfer type, pickup airport, destination
  
Step 2 — Schedule
  User picks: date/time, flight number, passenger count
  
Step 3 — Vehicle
  POST /api/transfers/estimate → real-time price per vehicle type
  User selects vehicle class
  
Step 4 — Confirm
  Price breakdown shown
  POST /api/transfers → booking created, status: "scheduled"
  Redirect to /transfers/:id?success=1
```

## Booking Status Machine

```
scheduled → driver_assigned → driver_arriving → in_progress → completed
     │
     └──→ cancelled (user cancels ≥1hr before pickup)
```

---

## Pricing Algorithm

```typescript
function calculatePrice(distanceKm, rideType, pickupTime, isAirport) {
  const base      = rideType.basePrice
  const distance  = max(0, distanceKm - 5) * rideType.pricePerKm
  const airport   = isAirport ? rideType.airportSurcharge : 0
  const night     = isNight(pickupTime) ? rideType.nightSurcharge : 0
  const subtotal  = base + distance + airport + night
  return max(subtotal, rideType.minimumPrice)
}
// Night = hours 22:00–06:00
// Airport surcharge = pickup OR destination is an airport
// Minimum 5km included in base price
```

---

## Database Indexes

| Collection | Indexes |
|------------|---------|
| User | email (unique) |
| Hotel | slug (unique), category+stars, isFeatured+rating, text(name,description,area) |
| Attraction | slug (unique), category, isFeatured+rating, text(name,description,area) |
| Airport | code (unique), slug |
| TransferBooking | userId+createdAt, status, bookingRef (unique), driverId, pickupTime |
| Driver | email (unique), isAvailable+isVerified |
| Vehicle | plateNumber (unique), rideTypeId |
| Review | targetId+targetModel, bookingId+userId (unique) |
