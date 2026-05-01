import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Attraction from '../../../../web/models/Attraction'
import { successResponse, paginatedResponse, handleApiError, NotFoundError } from '../../../../web/middleware/errorHandler'

function slugify(str: string) {
  return str.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-')
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page   = Math.max(1, parseInt(searchParams.get('page')  ?? '1'))
    const limit  = Math.min(100, parseInt(searchParams.get('limit') ?? '12'))
    const search = searchParams.get('search')
    const category = searchParams.get('category')
    const isFeatured = searchParams.get('isFeatured')
    const isActive = searchParams.get('isActive')
    const skip   = (page - 1) * limit

    await dbConnect()
    const query: Record<string, unknown> = {}
    if (search) query.$or = [
      { name: new RegExp(search, 'i') },
      { 'location.area': new RegExp(search, 'i') },
    ]
    if (category) query.category = category
    if (isFeatured === 'true') query.isFeatured = true
    if (isFeatured === 'false') query.isFeatured = false
    if (isActive === 'true') query.isActive = true
    if (isActive === 'false') query.isActive = false

    const [data, total] = await Promise.all([
      Attraction.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Attraction.countDocuments(query),
    ])

    return paginatedResponse(data, total, page, limit)
  } catch (e) {
    return handleApiError(e)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    await dbConnect()
    if (!body.slug && body.name) body.slug = slugify(body.name)
    const attraction = await Attraction.create(body)
    return successResponse(attraction, 'Attraction created', 201)
  } catch (e) {
    return handleApiError(e)
  }
}
