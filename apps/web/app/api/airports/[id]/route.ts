import { NextRequest } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import Airport from '@/models/Airport'
import { successResponse, handleApiError, NotFoundError } from '@/middleware/errorHandler'
import mongoose from 'mongoose'

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()
    const { id } = params
    // Support both slug (string) and MongoDB ObjectId lookups
    const isObjectId = mongoose.Types.ObjectId.isValid(id) && id.length === 24
    const airport = isObjectId
      ? await Airport.findById(id).lean()
      : await Airport.findOne({ slug: id }).lean()
    if (!airport) throw new NotFoundError('Airport')
    return successResponse(airport)
  } catch (e) {
    return handleApiError(e)
  }
}
