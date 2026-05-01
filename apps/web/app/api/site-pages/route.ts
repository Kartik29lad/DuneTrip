import { NextRequest } from 'next/server'
import { successResponse, handleApiError } from '@/middleware/errorHandler'
import {
  listPublicSitePages,
  type PublicSitePageType,
} from '@/services/siteContentService'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const pageTypeParam = searchParams.get('pageType')
    const pageKey = searchParams.get('pageKey')
    const routePath = searchParams.get('routePath')
    const limitParam = searchParams.get('limit')
    const limit = limitParam ? Number.parseInt(limitParam, 10) : undefined

    const pages = await listPublicSitePages({
      ...(pageTypeParam ? { pageType: pageTypeParam as PublicSitePageType } : {}),
      ...(pageKey ? { pageKey } : {}),
      ...(routePath ? { routePath } : {}),
      ...(limit ? { limit } : {}),
    })

    const response = successResponse(pages)
    response.headers.set('Cache-Control', 'public, max-age=180, stale-while-revalidate=900')
    return response
  } catch (error) {
    return handleApiError(error)
  }
}
