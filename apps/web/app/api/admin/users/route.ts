import { NextRequest } from 'next/server'
import { getAdminSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import User from '@/models/User'
import { paginatedResponse, handleApiError } from '@/middleware/errorHandler'

export async function GET(req: NextRequest) {
  try {
    await getAdminSession(req)

    const { searchParams } = new URL(req.url)
    const page   = Math.max(1, parseInt(searchParams.get('page')  ?? '1'))
    const limit  = Math.min(100, parseInt(searchParams.get('limit') ?? '15'))
    const search = searchParams.get('search')
    const role   = searchParams.get('role')
    const skip   = (page - 1) * limit

    await dbConnect()
    const query: Record<string, unknown> = {}
    if (role)   query.role = role
    if (search) query.$or  = [
      { name:  new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') },
    ]

    const [users, total] = await Promise.all([
      User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(query),
    ])

    return paginatedResponse(users, total, page, limit)
  } catch (e) {
    return handleApiError(e)
  }
}
