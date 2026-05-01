import { NextRequest } from 'next/server'
import { getAdminSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import Attraction from '@/models/Attraction'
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
    const item = await Attraction.findById(params.id).lean()
    if (!item) throw new NotFoundError('Attraction')
    return successResponse(item)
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
    const item = await Attraction.findByIdAndUpdate(params.id, { $set: body }, { new: true, runValidators: true })
    if (!item) throw new NotFoundError('Attraction')
    return successResponse(item, 'Attraction updated')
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
    const item = await Attraction.findByIdAndUpdate(params.id, { $set: body }, { new: true })
    if (!item) throw new NotFoundError('Attraction')
    return successResponse(item, 'Attraction updated')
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
    const item = await Attraction.findByIdAndDelete(params.id)
    if (!item) throw new NotFoundError('Attraction')
    return successResponse(null, 'Attraction deleted')
  } catch (e) {
    return handleApiError(e)
  }
}
