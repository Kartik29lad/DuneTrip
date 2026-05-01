import { NextRequest } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import { calculatePriceEstimate } from '@/services/priceService'
import { parseDubaiDateTimeString } from '@/services/dubaiTime'
import { successResponse, handleApiError, ValidationError } from '@/middleware/errorHandler'
import { z } from 'zod'

const pickupTimeSchema = z.string().min(1).refine(v => !!parseDubaiDateTimeString(v), 'Invalid pickupTime')

const schema = z.object({
  rideTypeId: z.string().min(1),
  pickupLocation: z.object({
    type:        z.enum(['airport','hotel','attraction','custom']),
    refId:       z.string().optional(),
    coordinates: z.tuple([z.number(), z.number()]).optional(),
    name:        z.string().optional(),
    address:     z.string().optional(),
  }),
  destination: z.object({
    type:        z.enum(['airport','hotel','attraction','custom']),
    refId:       z.string().optional(),
    coordinates: z.tuple([z.number(), z.number()]).optional(),
    name:        z.string().optional(),
    address:     z.string().optional(),
  }),
  pickupTime:     pickupTimeSchema,
  passengerCount: z.number().int().min(1).max(20).default(1),
  legs: z.array(
    z.object({
      pickupLocation: z.object({
        type:        z.enum(['airport','hotel','attraction','custom']),
        refId:       z.string().optional(),
        coordinates: z.tuple([z.number(), z.number()]).optional(),
        name:        z.string().optional(),
        address:     z.string().optional(),
      }),
      destination: z.object({
        type:        z.enum(['airport','hotel','attraction','custom']),
        refId:       z.string().optional(),
        coordinates: z.tuple([z.number(), z.number()]).optional(),
        name:        z.string().optional(),
        address:     z.string().optional(),
      }),
      pickupTime: pickupTimeSchema,
    })
  ).optional(),
  addOns: z.object({
    meetAndGreet:     z.boolean().optional(),
    extraLuggageBags: z.number().int().min(0).max(20).optional(),
  }).optional(),
  currency: z.string().length(3).optional(),
  plannedWaitMinutes:    z.number().int().min(0).max(240).optional(),
  freeWaitBufferMinutes: z.number().int().min(0).max(120).optional(),
  isRoundTrip:           z.boolean().optional(),
  promoCode:             z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body   = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      throw new ValidationError('Validation failed', parsed.error.flatten().fieldErrors as Record<string, string[]>)
    }

    await dbConnect()

    const pickupDate = parseDubaiDateTimeString(parsed.data.pickupTime)!
    const normalizedLegs = parsed.data.legs?.map(l => ({
      ...l,
      pickupTime: parseDubaiDateTimeString(l.pickupTime)!.toISOString(),
    }))
    const estimate = await calculatePriceEstimate({
      ...parsed.data,
      currency: parsed.data.currency?.toUpperCase?.(),
      isRoundTrip: parsed.data.isRoundTrip,
      pickupTime: pickupDate.toISOString(),
      legs: normalizedLegs,
      promoCode: parsed.data.promoCode,
    })
    return successResponse(estimate)
  } catch (e) {
    return handleApiError(e)
  }
}
