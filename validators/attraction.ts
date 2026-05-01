import { z } from 'zod'

export const attractionCategorySchema = z.enum([
  'adventure', 'cultural', 'shopping', 'dining',
  'landmark', 'entertainment', 'beach', 'nature',
])

export const createAttractionSchema = z.object({
  name:             z.string().min(2).max(150),
  slug:             z.string().optional(),
  description:      z.string().min(20),
  shortDescription: z.string().min(10).max(300),
  category:         attractionCategorySchema,
  coverImage:       z.string().url().optional(),
  images:           z.array(z.string().url()).default([]),
  location: z.object({
    address:     z.string().min(1),
    area:        z.string().min(1),
    city:        z.string().default('Dubai'),
    coordinates: z.tuple([z.number(), z.number()]).default([55.2708, 25.2048]),
  }),
  admissionFee: z.object({
    adult:    z.number().min(0).optional(),
    child:    z.number().min(0).optional(),
    currency: z.string().default('AED'),
  }).optional(),
  openingHours:  z.record(z.string()).optional(),
  duration:      z.string().optional(),
  tips:          z.string().optional(),
  tags:          z.array(z.string()).default([]),
  transferPrice: z.number().min(0).optional(),
  distanceFromAirport: z.number().min(0).optional(),
  isFeatured:    z.boolean().default(false),
  isActive:      z.boolean().default(true),
})

export const updateAttractionSchema = createAttractionSchema.partial()

export type CreateAttractionInput = z.infer<typeof createAttractionSchema>
export type UpdateAttractionInput = z.infer<typeof updateAttractionSchema>
