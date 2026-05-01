import { NextRequest } from 'next/server'
import {
  successResponse,
  handleApiError,
} from '@web/middleware/errorHandler'
import {
  getPublicSiteSettings,
  savePublicSiteSettings,
} from '@web/services/siteContentService'
import { revalidateTag } from 'next/cache'

export async function GET() {
  try {
    const settings = await getPublicSiteSettings()
    return successResponse(settings, 'Site settings loaded')
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const settings = await savePublicSiteSettings(body)
    revalidateTag('site-settings')
    revalidateTag('site-page')
    revalidateTag('home-page')
    return successResponse(settings, 'Site settings saved')
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PATCH(req: NextRequest) {
  return PUT(req)
}

