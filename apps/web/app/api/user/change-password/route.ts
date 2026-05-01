import { NextRequest, NextResponse } from 'next/server'
import { getRequiredSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import User from '@/models/User'
import {
  successResponse, handleApiError,
  NotFoundError, ValidationError, AppError,
} from '@/middleware/errorHandler'
import { z } from 'zod'

const schema = z.object({
  oldPassword: z.string().min(1),
  newPassword: z.string().min(8).max(100),
})

export async function POST(req: NextRequest) {
  try {
    const session = await getRequiredSession()

    const body   = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      throw new ValidationError('Validation failed', parsed.error.flatten().fieldErrors as Record<string, string[]>)
    }

    await dbConnect()
    const user = await User.findById(session.user.id).select('+password')
    if (!user) throw new NotFoundError('User')

    const ok = await user.comparePassword(parsed.data.oldPassword)
    if (!ok) throw new AppError(400, 'Current password is incorrect', 'INVALID_PASSWORD')

    user.password = parsed.data.newPassword
    await user.save()

    return successResponse(null, 'Password changed successfully')
  } catch (e) {
    return handleApiError(e)
  }
}
