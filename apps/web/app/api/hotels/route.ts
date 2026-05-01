import { NextRequest } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import Hotel from '@/models/Hotel'
import { paginatedResponse, handleApiError } from '@/middleware/errorHandler'

export async function GET(req: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)

    const page     = Math.max(1, parseInt(searchParams.get('page')  ?? '1'))
    const limit    = Math.min(50, parseInt(searchParams.get('limit') ?? '9'))
    const search   = searchParams.get('search')
    const category = searchParams.get('category')
    const stars    = searchParams.get('stars')
    const area     = searchParams.get('area')
    const featured = searchParams.get('featured')
    const sortBy   = searchParams.get('sortBy')
    const skip     = (page - 1) * limit

    const query: Record<string, unknown> = { isActive: true }

    if (search) {
      query.$text = { $search: search }
    }
    if (category) query.category = category
    if (stars)    query.stars    = parseInt(stars)
    if (area && area !== 'All Areas') query['location.area'] = new RegExp(area, 'i')
    if (featured === 'true') query.isFeatured = true

    let sort: any = { isFeatured: -1, rating: -1 }
    if (search) sort = { score: { $meta: 'textScore' } }
    else if (sortBy === 'price')  sort = { transferPrice: 1, stars: -1 }
    else if (sortBy === 'rating') sort = { rating: -1, stars: -1 }

    const [hotels, total] = await Promise.all([
      Hotel.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Hotel.countDocuments(query),
    ])

    const resp = paginatedResponse(hotels, total, page, limit)
    resp.headers.set('Cache-Control', 'public, max-age=120, stale-while-revalidate=600')
    return resp
  } catch (e) {
    return handleApiError(e)
  }
}
