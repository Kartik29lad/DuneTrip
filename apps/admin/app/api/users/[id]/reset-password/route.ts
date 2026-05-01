import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import User from '../../../../../../web/models/User'
import { successResponse, handleApiError, NotFoundError } from '../../../../../../web/middleware/errorHandler'

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()
    const user = await User.findById(params.id).select('email')
    if (!user) throw new NotFoundError('User')
    // Stub: In real impl, generate reset token/email
    return successResponse(null, 'Password reset link queued')
  } catch (e) {
    return handleApiError(e)
  }
}
