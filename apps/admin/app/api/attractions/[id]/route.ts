import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Attraction from '../../../../../web/models/Attraction'
import { successResponse, handleApiError, NotFoundError } from '../../../../../web/middleware/errorHandler'

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()
    const doc = await Attraction.findById(params.id).lean()
    if (!doc) throw new NotFoundError('Attraction')
    return successResponse(doc)
  } catch (e) {
    return handleApiError(e)
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json()
    await dbConnect()
    const doc = await Attraction.findByIdAndUpdate(params.id, { $set: body }, { new: true, runValidators: true })
    if (!doc) throw new NotFoundError('Attraction')
    return successResponse(doc, 'Attraction updated')
  } catch (e) {
    return handleApiError(e)
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json()
    await dbConnect()
    const doc = await Attraction.findByIdAndUpdate(params.id, { $set: body }, { new: true })
    if (!doc) throw new NotFoundError('Attraction')
    return successResponse(doc, 'Attraction updated')
  } catch (e) {
    return handleApiError(e)
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()
    const doc = await Attraction.findByIdAndDelete(params.id)
    if (!doc) throw new NotFoundError('Attraction')
    return successResponse(null, 'Attraction deleted')
  } catch (e) {
    return handleApiError(e)
  }
}
