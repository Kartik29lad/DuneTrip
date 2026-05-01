import SitePageRenderer from '@/components/site/SitePageRenderer'
import SupportDock from '@/components/site/SupportDock'
import type { SupportContact } from '@/components/site/SupportDock'
import {
  getDefaultSitePage,
  getPublicSitePage,
  getPublicSiteSettings,
} from '@/services/siteContentService'

export default async function HelpPage() {
  const [page, settings] = await Promise.all([
    getPublicSitePage('/help'),
    getPublicSiteSettings(),
  ])
  const resolvedPage = page ?? getDefaultSitePage('/help')
  const supportContacts =
    settings.support?.contacts ??
    ([
      { label: 'Email', type: 'email', value: settings.contact.supportEmail ?? '' },
      { label: 'Phone', type: 'phone', value: settings.contact.supportPhone ?? '' },
      { label: 'WhatsApp', type: 'whatsapp', value: settings.contact.whatsapp ?? '' },
    ].filter(contact => Boolean(contact.value)) as SupportContact[])

  if (!resolvedPage) {
    const supportEmail = settings.contact.supportEmail ?? 'Dunetrip84@gmail.com'
    const supportPhone = settings.contact.supportPhone ?? '+91 7069135322'
    const phoneHref = supportPhone.replace(/[^\d+]/g, '')
    return (
      <>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-sand">
          <h1 className="text-3xl sm:text-4xl font-display mb-4">Help Center</h1>
          <p className="text-sand/70 leading-relaxed">
            Help content is not published yet. Add a “help” page in Admin → Site Pages
            to replace this default view.
          </p>
          <div className="mt-8 space-y-3 text-sand/60 text-sm">
            <p>• Book at least 2 hours in advance for airport pickups.</p>
            <p>• Free child seats on request — add them before checkout.</p>
            <p>• Free cancellation up to 1 hour before pickup.</p>
            <p>
              • Support:{' '}
              <a href={`mailto:${supportEmail}`} className="text-gold hover:text-sand transition-colors">
                {supportEmail}
              </a>{' '}
              ·{' '}
              <a href={`tel:${phoneHref}`} className="text-gold hover:text-sand transition-colors">
                {supportPhone}
              </a>{' '}
              · 24/7
            </p>
          </div>
        </div>
        <SupportDock contacts={supportContacts} />
      </>
    )
  }

  return (
    <SitePageRenderer
      page={resolvedPage}
      supportContacts={supportContacts}
    />
  )
}
