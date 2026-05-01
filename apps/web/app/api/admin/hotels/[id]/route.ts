import { NextRequest } from 'next/server'
import { getAdminSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import Hotel from '@/models/Hotel'
import {
  successResponse, handleApiError,
  NotFoundError,
} from '@/middleware/errorHandler'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await getAdminSession(req)
    await dbConnect()
    const hotel = await Hotel.findById(params.id).lean()
    if (!hotel) throw new NotFoundError('Hotel')
    return successResponse(hotel)
  } catch (e) {
    return handleApiError(e)
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await getAdminSession(req)

    const body = await req.json()
    await dbConnect()

    const hotel = await Hotel.findByIdAndUpdate(
      params.id,
      { $set: body },
      { new: true, runValidators: true }
    )
    if (!hotel) throw new NotFoundError('Hotel')
    return successResponse(hotel, 'Hotel updated')
  } catch (e) {
    return handleApiError(e)
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await getAdminSession(req)

    const body = await req.json()
    await dbConnect()

    const hotel = await Hotel.findByIdAndUpdate(
      params.id,
      { $set: body },
      { new: true }
    )
    if (!hotel) throw new NotFoundError('Hotel')
    return successResponse(hotel, 'Hotel updated')
  } catch (e) {
    return handleApiError(e)
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await getAdminSession(req)

    await dbConnect()
    const hotel = await Hotel.findByIdAndDelete(params.id)
    if (!hotel) throw new NotFoundError('Hotel')
    return successResponse(null, 'Hotel deleted')
  } catch (e) {
    return handleApiError(e)
  }
}
