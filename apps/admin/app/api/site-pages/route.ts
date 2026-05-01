import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import SitePage from '../../../../../models/SitePage'
import { ensureDefaultPagesExist } from '../../../../web/services/siteContentService'
import {
  successResponse,
  paginatedResponse,
  handleApiError,
  ValidationError,
} from '../../../../web/middleware/errorHandler'
import { revalidateTag } from 'next/cache'

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
}

function normalizeRoutePath(routePath?: string | null) {
  if (!routePath) return undefined
  const trimmed = routePath.trim()
  if (!trimmed) return undefined
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

function validateSitePage(body: any) {
  const errors: Record<string, string[]> = {}
  const add = (field: string, msg: string) => {
    if (!errors[field]) errors[field] = []
    errors[field].push(msg)
  }

  if (!body.title || !String(body.title).trim()) add('title', 'Title is required')
  if (!body.pageKey || !String(body.pageKey).trim()) add('pageKey', 'Page key is required')

  if (body.status && !['draft', 'published'].includes(body.status)) {
    add('status', 'Status must be draft or published')
  }

  if (body.pageType && !['home', 'static', 'auth', 'planner', 'marketing'].includes(body.pageType)) {
    add('pageType', 'Invalid page type')
  }

  if (body.sections && !Array.isArray(body.sections)) {
    add('sections', 'Sections must be an array')
  }

  if (Object.keys(errors).length) throw new ValidationError('Site page validation failed', errors)
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, Number.parseInt(searchParams.get('page') ?? '1', 10))
    const limit = Math.min(100, Number.parseInt(searchParams.get('limit') ?? '12', 10))
    const search = searchParams.get('search')?.trim()
    const pageType = searchParams.get('pageType')?.trim()
    const status = searchParams.get('status')?.trim()
    const skip = (page - 1) * limit

    await ensureDefaultPagesExist()
    await dbConnect()

    const query: Record<string, unknown> = {}

    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { pageKey: new RegExp(search, 'i') },
        { routePath: new RegExp(search, 'i') },
      ]
    }

    if (pageType) query.pageType = pageType
    if (status) query.status = status

    const [pages, total] = await Promise.all([
      SitePage.find(query).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
      SitePage.countDocuments(query),
    ])

    return paginatedResponse(pages, total, page, limit, 'Site pages loaded')
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    await dbConnect()

    validateSitePage(body)

    const payload = {
      ...body,
      pageKey: slugify(body.pageKey || body.title || 'page'),
      slug: body.slug ? slugify(body.slug) : undefined,
      sections: Array.isArray(body.sections) ? body.sections : [],
      routePath: normalizeRoutePath(body.routePath),
      seo: {
        ...(body.seo ?? {}),
        keywords: Array.isArray(body.seo?.keywords) ? body.seo.keywords : [],
      },
      isActive: body.isActive ?? true,
      status: body.status ?? 'draft',
      version: body.version ?? 1,
      publishedAt: body.status === 'published' ? new Date() : undefined,
    }

    const sitePage = await SitePage.create(payload)
    revalidateTag('site-page')
    revalidateTag('home-page')
    return successResponse(sitePage, 'Site page created', 201)
  } catch (error) {
    return handleApiError(error)
  }
}
