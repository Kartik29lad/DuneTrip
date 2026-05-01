import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Review from '@web/models/Review'
import { successResponse, handleApiError } from '@web/middleware/errorHandler'

interface Params {
  params: { id: string }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const body = await req.json()
    await dbConnect()

    const review = await Review.findByIdAndUpdate(params.id, body, { new: true })
    if (!review) {
      throw new Error('Review not found')
    }

    return successResponse(review, 'Review updated')
  } catch (e) {
    return handleApiError(e)
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    await dbConnect()
    const review = await Review.findByIdAndDelete(params.id)
    if (!review) {
      throw new Error('Review not found')
    }
    return successResponse(null, 'Review deleted')
  } catch (e) {
    return handleApiError(e)
  }
}
