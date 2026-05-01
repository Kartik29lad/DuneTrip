import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import SitePage from '../../../../../../models/SitePage'
import {
  successResponse,
  handleApiError,
  NotFoundError,
  ValidationError,
} from '../../../../../web/middleware/errorHandler'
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

  if (body.title !== undefined && !String(body.title).trim()) add('title', 'Title is required')
  if (body.pageKey !== undefined && !String(body.pageKey).trim()) add('pageKey', 'Page key is required')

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

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const sitePage = await SitePage.findById(params.id).lean()

    if (!sitePage) {
      throw new NotFoundError('Site page')
    }

    return successResponse(sitePage, 'Site page loaded')
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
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
      publishedAt:
        body.status === 'published'
          ? body.publishedAt ?? new Date()
          : undefined,
    }

    const sitePage = await SitePage.findByIdAndUpdate(params.id, payload, {
      new: true,
      runValidators: true,
    }).lean()

    if (!sitePage) {
      throw new NotFoundError('Site page')
    }

    revalidateTag('site-page')
    revalidateTag('home-page')

    return successResponse(sitePage, 'Site page updated')
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PATCH(req: NextRequest, context: { params: { id: string } }) {
  return PUT(req, context)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()

    const sitePage = await SitePage.findByIdAndDelete(params.id).lean()
    if (!sitePage) {
      throw new NotFoundError('Site page')
    }

    revalidateTag('site-page')
    revalidateTag('home-page')

    return successResponse(sitePage, 'Site page deleted')
  } catch (error) {
    return handleApiError(error)
  }
}
