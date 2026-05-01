import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Review from '@web/models/Review'
import { paginatedResponse, handleApiError } from '@web/middleware/errorHandler'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page   = Math.max(1, parseInt(searchParams.get('page')  ?? '1'))
    const limit  = Math.min(100, parseInt(searchParams.get('limit') ?? '20'))
    const search = searchParams.get('search')
    const targetModel = searchParams.get('targetModel')
    const isPublished = searchParams.get('isPublished')
    const skip   = (page - 1) * limit

    await dbConnect()
    const query: Record<string, unknown> = {}
    
    if (search) {
      query.$or = [
        { comment: new RegExp(search, 'i') },
      ]
    }
    
    if (targetModel) query.targetModel = targetModel
    if (isPublished === 'true') query.isPublished = true
    if (isPublished === 'false') query.isPublished = false

    const [reviews, total] = await Promise.all([
      Review.find(query)
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Review.countDocuments(query),
    ])

    return paginatedResponse(reviews, total, page, limit)
  } catch (e) {
    return handleApiError(e)
  }
}
