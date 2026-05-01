import { NextRequest } from 'next/server'
import { getRequiredSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import User from '@/models/User'
import {
  successResponse, handleApiError,
  NotFoundError, ValidationError,
} from '@/middleware/errorHandler'
import { z } from 'zod'

const updateSchema = z.object({
  name:  z.string().min(2).max(100).optional(),
  phone: z.string().optional(),
})

export async function GET() {
  try {
    const session = await getRequiredSession()

    await dbConnect()
    const user = await User.findById(session.user.id).select('-password')
    if (!user) throw new NotFoundError('User')

    return successResponse(user)
  } catch (e) {
    return handleApiError(e)
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getRequiredSession()

    const body   = await req.json()
    const parsed = updateSchema.safeParse(body)
    if (!parsed.success) {
      throw new ValidationError('Validation failed', parsed.error.flatten().fieldErrors as Record<string, string[]>)
    }

    await dbConnect()
    const user = await User.findByIdAndUpdate(
      session.user.id,
      { $set: parsed.data },
      { new: true, runValidators: true }
    ).select('-password')

    if (!user) throw new NotFoundError('User')
    return successResponse(user, 'Profile updated successfully')
  } catch (e) {
    return handleApiError(e)
  }
}
