import { z } from 'zod'

export const bookingLocationSchema = z.object({
  name:        z.string().min(1, 'Location name is required'),
  address:     z.string().min(1, 'Address is required'),
  type:        z.enum(['airport', 'hotel', 'attraction', 'custom']),
  refId:       z.string().optional(),
  coordinates: z.tuple([z.number(), z.number()]).optional(),
})

export const createBookingSchema = z.object({
  rideTypeId: z.string().min(1, 'Vehicle type is required'),
  transferType: z.enum([
    'airport_to_hotel',
    'hotel_to_airport',
    'airport_to_airport',
    'airport_to_attraction',
    'attraction_to_airport',
  ]),
  pickupLocation:  bookingLocationSchema,
  destination:     bookingLocationSchema,
  pickupTime:      z.string().datetime('Invalid pickup date/time'),
  flightNumber:    z.string().max(10).optional(),
  passengerCount:  z.number().int().min(1).max(20).default(1),
  luggageCount:    z.number().int().min(0).max(20).default(1),
  specialRequests: z.string().max(500).optional(),
  isRoundTrip:     z.boolean().default(false),
}).refine(
  (data) => new Date(data.pickupTime).getTime() > Date.now() + 2 * 3600 * 1000,
  { message: 'Pickup must be at least 2 hours from now', path: ['pickupTime'] }
)

export const priceEstimateSchema = z.object({
  rideTypeId:     z.string().min(1),
  pickupLocation: bookingLocationSchema.partial({ name: true, address: true }),
  destination:    bookingLocationSchema.partial({ name: true, address: true }),
  pickupTime:     z.string(),
  passengerCount: z.number().int().min(1).max(20).default(1),
})

export type CreateBookingInput  = z.infer<typeof createBookingSchema>
export type PriceEstimateInput  = z.infer<typeof priceEstimateSchema>
export type BookingLocationInput = z.infer<typeof bookingLocationSchema>
