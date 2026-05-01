import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { getAdminSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import { handleApiError, successResponse } from '@/middleware/errorHandler'

function normalizeValue(value: unknown): unknown {
  if (value instanceof Date) return value.toISOString()
  if (Array.isArray(value)) return value.map(normalizeValue)

  if (value && typeof value === 'object') {
    if ('_bsontype' in (value as Record<string, unknown>) && 'toString' in (value as Record<string, unknown>)) {
      return String(value)
    }

    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, nested]) => [
        key,
        key.toLowerCase().includes('password') ? '[REDACTED]' : normalizeValue(nested),
      ])
    )
  }

  return value
}

export async function GET(req: NextRequest) {
  try {
    await getAdminSession(req)
    await dbConnect()

    const db = mongoose.connection.db
    if (!db) {
      throw new Error('Database connection is not available')
    }

    const { searchParams } = new URL(req.url)
    const collection = searchParams.get('collection')
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '20')))
    const skip = (page - 1) * limit

    const list = await db.listCollections().toArray()
    const collections = await Promise.all(
      list.map(async item => ({
        name: item.name,
        count: await db.collection(item.name).countDocuments(),
      }))
    )
    const sortedCollections = collections.sort((a, b) => a.name.localeCompare(b.name))

    if (!collection) {
      return successResponse({ collections: sortedCollections })
    }

    const selected = sortedCollections.find(item => item.name === collection)
    if (!selected) {
      return NextResponse.json({ success: false, message: 'Collection not found' }, { status: 404 })
    }

    const docs = await db.collection(collection).find({}).skip(skip).limit(limit).toArray()

    return successResponse({
      collections: sortedCollections,
      collection: selected.name,
      documents: docs.map(doc => normalizeValue(doc)),
      pagination: {
        total: selected.count,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(selected.count / limit)),
        hasNextPage: page * limit < selected.count,
        hasPrevPage: page > 1,
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}
