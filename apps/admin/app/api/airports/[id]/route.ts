import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Airport from '@web/models/Airport'
import { successResponse, handleApiError, NotFoundError } from '@web/middleware/errorHandler'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const airport = await Airport.findById(params.id).lean()
    if (!airport) throw new NotFoundError('Airport')
    return successResponse(airport, 'Airport loaded')
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    await dbConnect()
    const airport = await Airport.findByIdAndUpdate(params.id, body, { new: true, runValidators: true }).lean()
    if (!airport) throw new NotFoundError('Airport')
    return successResponse(airport, 'Airport updated')
  } catch (error) {
    return handleApiError(error)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const airport = await Airport.findByIdAndDelete(params.id).lean()
    if (!airport) throw new NotFoundError('Airport')
    return successResponse(airport, 'Airport deleted')
  } catch (error) {
    return handleApiError(error)
  }
}
