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
    const user = await User.findById(params.id).select('email name role')
    if (!user) throw new NotFoundError('User')
    // Stub: In real impl, issue a short-lived impersonation token.
    return successResponse({ user }, 'Impersonation token stubbed')
  } catch (e) {
    return handleApiError(e)
  }
}
