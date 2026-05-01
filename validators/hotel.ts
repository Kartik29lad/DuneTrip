import { z } from 'zod'

const locationSchema = z.object({
  address:     z.string().min(1),
  area:        z.string().min(1),
  city:        z.string().default('Dubai'),
  country:     z.string().default('UAE'),
  coordinates: z.tuple([z.number(), z.number()]).default([55.2708, 25.2048]),
})

export const createHotelSchema = z.object({
  name:             z.string().min(2).max(150),
  slug:             z.string().optional(),
  description:      z.string().min(20),
  shortDescription: z.string().min(10).max(300),
  stars:            z.number().int().min(1).max(7),
  category:         z.enum(['budget', 'midrange', 'luxury', 'ultra-luxury']),
  coverImage:       z.string().url().optional(),
  images:           z.array(z.string().url()).default([]),
  location:         locationSchema,
  amenities:        z.array(z.string()).default([]),
  tags:             z.array(z.string()).default([]),
  phone:            z.string().optional(),
  website:          z.string().url().optional(),
  email:            z.string().email().optional(),
  checkInTime:      z.string().optional(),
  checkOutTime:     z.string().optional(),
  transferPrice:    z.number().min(0).optional(),
  distanceFromAirport: z.number().min(0).optional(),
  isFeatured:       z.boolean().default(false),
  isActive:         z.boolean().default(true),
})

export const updateHotelSchema = createHotelSchema.partial()

export type CreateHotelInput = z.infer<typeof createHotelSchema>
export type UpdateHotelInput = z.infer<typeof updateHotelSchema>
