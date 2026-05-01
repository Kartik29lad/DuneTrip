# Testing Plan (stubs to implement)

## E2E (Playwright / Cypress)
- Booking flow – airport arrival:
  1) Select Airport Transfer, Arriving, pickup DXB, drop hotel, set time >2h, choose vehicle, confirm.
  2) Assert booking created and success page rendered.
- Booking flow – city ride:
  1) Select City Ride, pickup hotel, drop attraction, set time >2h, choose vehicle, confirm.
  2) Assert booking created.
- Admin login & availability:
  1) Admin signs in, opens Drivers table, selects multiple, bulk “Set Available/Unavailable”, verify status persists.
  2) Repeat for Vehicles.

## API Integration (supertest)
- POST /api/transfers validates city + airport transferType regex and enforces 2h rule.
- POST /api/admin/availability updates driver.isAvailable and vehicle.isActive; rejects bad entity/ids.

## Unit
- priceService: night surcharge, airport surcharge, minimum price.
- deriveTransferType helper in TransferBookingForm (arriving/departing vs city).

## Smoke
- Home hero → `/transfers/book?ride=airport` links work.
- Static pages render: /help, /legal, /promotions.
