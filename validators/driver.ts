import { z } from 'zod'

export const createDriverSchema = z.object({
  name:            z.string().min(2).max(100),
  email:           z.string().email(),
  phone:           z.string().min(7).max(20),
  licenseNumber:   z.string().min(4).max(30),
  nationalityCode: z.string().length(2).default('AE'),
  avatar:          z.string().url().optional(),
  vehicleId:       z.string().optional(),
  isAvailable:     z.boolean().default(true),
})

export const updateDriverSchema = createDriverSchema.partial().extend({
  isVerified: z.boolean().optional(),
  rating:     z.number().min(0).max(5).optional(),
})

export type CreateDriverInput = z.infer<typeof createDriverSchema>
export type UpdateDriverInput = z.infer<typeof updateDriverSchema>
