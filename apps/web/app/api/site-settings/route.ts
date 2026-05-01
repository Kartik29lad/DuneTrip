import { NextRequest } from 'next/server'
import { successResponse, handleApiError } from '@/middleware/errorHandler'
import { getPublicSiteSettings } from '@/services/siteContentService'

export async function GET(_req: NextRequest) {
  try {
    const settings = await getPublicSiteSettings()
    const response = successResponse(settings)
    response.headers.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=1200')
    return response
  } catch (error) {
    return handleApiError(error)
  }
}
