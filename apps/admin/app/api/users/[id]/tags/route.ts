import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import User from '../../../../../../web/models/User'
import { successResponse, handleApiError, NotFoundError, ValidationError } from '../../../../../../web/middleware/errorHandler'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json() as { tags?: string[] }
    if (!Array.isArray(body.tags)) throw new ValidationError('tags must be an array')

    const tags = body.tags.map(t => t.trim()).filter(Boolean)

    await dbConnect()
    const user = await User.findByIdAndUpdate(
      params.id,
      { $set: { tags } },
      { new: true, runValidators: false }
    ).select('tags')

    if (!user) throw new NotFoundError('User')
    return successResponse(user.tags ?? [], 'Tags updated')
  } catch (e) {
    return handleApiError(e)
  }
}
