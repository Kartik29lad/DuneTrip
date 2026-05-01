import { NextRequest } from 'next/server'
import {
  successResponse,
  handleApiError,
  NotFoundError,
} from '@/middleware/errorHandler'
import { getHomePageContent, getPublicSitePage } from '@/services/siteContentService'

export async function GET(
  _req: NextRequest,
  { params }: { params: { pageKey: string } }
) {
  try {
    const page = params.pageKey === 'home'
      ? await getHomePageContent()
      : await getPublicSitePage(params.pageKey)

    if (!page) {
      throw new NotFoundError('Site page')
    }

    const response = successResponse(page)
    response.headers.set('Cache-Control', 'public, max-age=180, stale-while-revalidate=900')
    return response
  } catch (error) {
    return handleApiError(error)
  }
}
