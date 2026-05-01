import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import User from '../../../../../../web/models/User'
import { successResponse, handleApiError, NotFoundError, ValidationError } from '../../../../../../web/middleware/errorHandler'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json() as { text?: string; author?: string }
    if (!body.text || !body.text.trim()) throw new ValidationError('Note text is required')

    await dbConnect()
    const user = await User.findById(params.id)
    if (!user) throw new NotFoundError('User')

    user.adminNotes = user.adminNotes ?? []
    user.adminNotes.push({ text: body.text.trim(), author: body.author ?? 'admin', createdAt: new Date() })
    await user.save()

    return successResponse(user.adminNotes.slice(-5), 'Note added')
  } catch (e) {
    return handleApiError(e)
  }
}
