# DuneTrip API Reference

Base URL: `http://localhost:3000/api`

All responses follow this envelope:
```json
{ "success": true, "message": "...", "data": { ... } }
```

Paginated responses include:
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 100, "page": 1, "limit": 10,
    "totalPages": 10, "hasNextPage": true, "hasPrevPage": false
  }
}
```

---

## Authentication

### POST `/api/auth/register`
Register a new user account.

**Body:**
```json
{
  "name":     "Jane Smith",
  "email":    "jane@example.com",
  "password": "Secure123",
  "phone":    "+971501234567"
}
```

**Response `201`:**
```json
{ "success": true, "data": { "id": "...", "name": "Jane Smith", "role": "user" } }
```

### POST `/api/auth/signin` *(NextAuth)*
Sign in with email + password via NextAuth credentials provider.

---

## Hotels

### GET `/api/hotels`
List hotels with optional filters.

| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Full-text search |
| `category` | `budget\|midrange\|luxury\|ultra-luxury` | Filter by category |
| `stars` | number | Filter by star rating |
| `featured` | `true` | Only featured hotels |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 9, max: 50) |

### GET `/api/hotels/:slug`
Get a single hotel by slug.

---

## Attractions

### GET `/api/attractions`
List attractions with optional filters.

| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Full-text search |
| `category` | string | `adventure\|cultural\|shopping\|dining\|landmark\|entertainment\|beach\|nature` |
| `featured` | `true` | Only featured attractions |
| `page` | number | Page number |
| `limit` | number | Items per page |

### GET `/api/attractions/:slug`
Get a single attraction by slug.

---

## Airports

### GET `/api/airports`
List all active airports.

### GET `/api/airports/:id`
Get airport by MongoDB ID.

---

## Ride Types

### GET `/api/ride-types`
List all active vehicle types with pricing rules.

---

## Transfers

### POST `/api/transfers/estimate`
Get a price estimate before booking.

**Body:**
```json
{
  "rideTypeId": "...",
  "pickupLocation": { "type": "airport", "refId": "...", "name": "DXB T3" },
  "destination":    { "type": "hotel",   "coordinates": [55.185, 25.141], "name": "Burj Al Arab" },
  "pickupTime":     "2025-12-01T14:00:00.000Z",
  "passengerCount": 2
}
```

**Response:**
```json
{
  "breakdown": {
    "basePrice": 70, "distanceCharge": 56.5,
    "airportSurcharge": 20, "nightSurcharge": 0,
    "totalPrice": 146.5, "distanceKm": 24.2, "currency": "AED"
  },
  "estimatedDriveMinutes": 35,
  "rideTypeName": "Business Sedan"
}
```

### GET `/api/transfers` 🔒
List the authenticated user's bookings.

| Param | Type | Description |
|-------|------|-------------|
| `status` | string | Filter by status |
| `page` | number | Page number |
| `limit` | number | Items per page |

### POST `/api/transfers` 🔒
Create a new transfer booking.

**Body:**
```json
{
  "rideTypeId":     "...",
  "transferType":   "airport_to_hotel",
  "pickupLocation": { "name": "DXB T3", "address": "...", "type": "airport", "refId": "..." },
  "destination":    { "name": "Burj Al Arab", "address": "...", "type": "hotel" },
  "pickupTime":     "2025-12-01T14:00:00.000Z",
  "flightNumber":   "EK001",
  "passengerCount": 2,
  "luggageCount":   3,
  "isRoundTrip":    false
}
```

**Response `201`:**
```json
{ "data": { "_id": "...", "bookingRef": "DT-1234567-ABCDE", "price": 146.5, "status": "scheduled" } }
```

### GET `/api/transfers/:id` 🔒
Get a booking by ID (owner or admin only). Populates rideType, driver, vehicle.

### PATCH `/api/transfers/:id` 🔒
Cancel a booking (owner only). Only `scheduled` status, ≥1 hour before pickup.

---

## Trip Planner

### POST `/api/trip-planner/generate`
Generate an AI-powered Dubai itinerary via GPT-4o-mini.

**Body:**
```json
{
  "interests": ["adventure", "cultural", "food"],
  "budget":    "Luxury",
  "duration":  "5 days",
  "travelers": "2 adults",
  "notes":     "Celebrating anniversary"
}
```

**Response:**
```json
{
  "data": {
    "title": "5-Day Dubai Anniversary Escape",
    "overview": "...",
    "bestTimeToVisit": "October–April",
    "days": [{ "day": 1, "title": "...", "activities": [...] }],
    "travelTips": ["..."]
  }
}
```

---

## User (Authenticated)

### GET `/api/user/profile` 🔒
Get the logged-in user's profile.

### PUT `/api/user/profile` 🔒
Update name and phone.

### GET `/api/user/bookings` 🔒
Paginated list of user's transfer bookings.

### POST `/api/user/change-password` 🔒
```json
{ "oldPassword": "...", "newPassword": "NewSecure123" }
```

---

## Admin (Admin Role Required)

All admin routes require `role: "admin"` in the session.

### GET `/api/admin/stats`
Dashboard statistics: transfers, revenue, users, drivers, hotels, attractions.

### GET `/api/admin/users`
Paginated list of all users. Supports `?search=&role=`.

### PATCH `/api/admin/users/:id`
Update user fields: `role`, `isActive`, `name`, `phone`.

### DELETE `/api/admin/users/:id`
Delete a user.

### GET `/api/admin/transfers`
Paginated list of all transfers. Supports `?status=`.

### PATCH `/api/admin/transfers/:id`
Update transfer: `status`, `driverId`, `vehicleId`.

### GET/POST `/api/admin/hotels`
List all hotels (incl. inactive) or create new.

### GET/PUT/PATCH/DELETE `/api/admin/hotels/:id`
Full CRUD for a hotel.

### GET/POST `/api/admin/attractions`
List all attractions or create new.

### GET/PUT/PATCH/DELETE `/api/admin/attractions/:id`
Full CRUD for an attraction.

### GET/POST `/api/admin/drivers`
List all drivers or create new.

### GET/PATCH/DELETE `/api/admin/drivers/:id`
Read, update, or delete a driver.

### GET/POST `/api/admin/vehicles`
List fleet or add vehicle.

### PATCH/DELETE `/api/admin/vehicles/:id`
Update or delete a vehicle.

---

## Error Responses

| HTTP Code | Code | Description |
|-----------|------|-------------|
| 400 | `VALIDATION_ERROR` | Invalid request body |
| 401 | `UNAUTHORIZED` | Not authenticated |
| 403 | `FORBIDDEN` | Insufficient role |
| 404 | `NOT_FOUND` | Resource not found |
| 409 | `CONFLICT` | Duplicate (e.g. email) |
| 500 | `INTERNAL_ERROR` | Server error |

```json
{
  "success": false,
  "message": "Pickup must be at least 2 hours from now",
  "code": "VALIDATION_ERROR"
}
```
