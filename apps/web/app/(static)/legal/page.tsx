import SitePageRenderer from '@/components/site/SitePageRenderer'
import { getDefaultSitePage, getPublicSitePage } from '@/services/siteContentService'

export default async function LegalPage() {
  const page = (await getPublicSitePage('/legal')) ?? getDefaultSitePage('/legal')
  if (!page) {
    throw new Error('Legal content is unavailable')
  }
  return (
    <SitePageRenderer page={page} />
  )
}
