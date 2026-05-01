import SitePageRenderer from '@/components/site/SitePageRenderer'
import type { SupportContact } from '@/components/site/SupportDock'
import {
  getDefaultSitePage,
  getPublicSitePage,
  getPublicSiteSettings,
} from '@/services/siteContentService'

export default async function AboutPage() {
  const [page, settings] = await Promise.all([
    getPublicSitePage('/about'),
    getPublicSiteSettings(),
  ])
  const resolvedPage = page ?? getDefaultSitePage('/about')
  const supportContacts =
    settings.support?.contacts ??
    ([
      { label: 'Email', type: 'email', value: settings.contact.supportEmail ?? '' },
      { label: 'Phone', type: 'phone', value: settings.contact.supportPhone ?? '' },
      { label: 'WhatsApp', type: 'whatsapp', value: settings.contact.whatsapp ?? '' },
    ].filter(contact => Boolean(contact.value)) as SupportContact[])

  if (!resolvedPage) {
    return null
  }

  return (
    <SitePageRenderer
      page={resolvedPage}
      supportContacts={supportContacts}
    />
  )
}
