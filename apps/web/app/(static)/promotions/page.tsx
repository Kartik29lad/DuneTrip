import SitePageRenderer from '@/components/site/SitePageRenderer'
import { getDefaultSitePage, getPublicSitePage } from '@/services/siteContentService'

export default async function PromotionsPage() {
  const page = (await getPublicSitePage('/promotions')) ?? getDefaultSitePage('/promotions')
  if (!page) {
    throw new Error('Promotions content is unavailable')
  }
  return (
    <SitePageRenderer page={page} />
  )
}
