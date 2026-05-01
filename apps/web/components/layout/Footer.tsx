import Link from 'next/link'
import { getPublicSiteSettings } from '@/services/siteContentService'
import Logo from '../ui/Logo'

function renderBrandName(name: string) {
  const tripIndex = name.toLowerCase().lastIndexOf('trip')
  if (tripIndex <= 0) {
    return name
  }

  return (
    <>
      {name.slice(0, tripIndex)}
      <span className="text-gold">{name.slice(tripIndex)}</span>
    </>
  )
}

function isExternalHref(href: string) {
  return href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:')
}

export default async function Footer() {
  const settings = await getPublicSiteSettings()
  const footerGroups = [...settings.navigation.footerGroups]
    .filter(group => group.isVisible !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))

  const hasAbout = footerGroups.some(group => group.links?.some(link => link.href === '/about'))
  const hasHelp = footerGroups.some(group => group.links?.some(link => link.href === '/help'))
  const hasFleet = footerGroups.some(group => group.links?.some(link => link.href === '/fleet'))
  const hasAirports = footerGroups.some(group => group.links?.some(link => link.href === '/airports'))

  if (!hasAbout || !hasHelp || !hasFleet || !hasAirports) {
    const supportGroup = footerGroups.find(g => g.title?.toLowerCase() === 'support')
    const exploreGroup = footerGroups.find(g => g.title?.toLowerCase() === 'explore')
    const ensureLink = (href: string, label: string, order: number) => ({ label, href, isVisible: true, sortOrder: order })

    if (supportGroup) {
      const links = supportGroup.links ?? []
      if (!hasAbout) links.push(ensureLink('/about', 'About', 0))
      if (!hasHelp) links.push(ensureLink('/help', 'Help Centre', 1))
      supportGroup.links = links
      supportGroup.links.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    }

    if (exploreGroup) {
      const links = exploreGroup.links ?? []
      if (!hasFleet) links.push(ensureLink('/fleet', 'Fleet', 2))
      if (!hasAirports) links.push(ensureLink('/airports', 'Airports', 3))
      exploreGroup.links = links
      exploreGroup.links.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    } else {
      // If no explore group exists, we don't force one as our main goal is to enrich the existing one
    }
  }

  const socialLinks = [...settings.contact.socials]
    .filter(link => link.isVisible !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))

  return (
    <footer className="border-t border-gold/10 bg-navy-dark mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <Logo 
                customUrl={settings.brand.logoUrl} 
                className="h-9"
              />
            </div>
            <p className="text-sand/50 text-sm leading-relaxed mb-5">
              {settings.brand.tagline ?? "Dubai's premier pre-scheduled airport transfer and travel exploration platform."}
            </p>
            <div className="flex gap-3">
              {socialLinks.map(link => (
                <a
                  key={`${link.platform}-${link.href}`}
                  href={link.href}
                  target={link.openInNewTab ? '_blank' : undefined}
                  rel={link.openInNewTab ? 'noreferrer' : undefined}
                  className="w-9 h-9 rounded-lg glass flex items-center justify-center text-sand/40 hover:text-gold transition-colors"
                >
                  <span className="text-xs capitalize">{link.platform[0]?.toUpperCase() ?? link.label[0]}</span>
                </a>
              ))}
            </div>
          </div>

          {footerGroups.map(group => (
            <div key={group.title}>
              <p className="text-sand/90 font-semibold text-sm tracking-wider uppercase mb-4">{group.title}</p>
              <ul className="space-y-2.5">
                {group.links
                  .filter(link => link.isVisible !== false)
                  .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
                  .map(link => (
                    <li key={`${group.title}-${link.label}-${link.href}`}>
                      {isExternalHref(link.href) ? (
                        <a
                          href={link.href}
                          target={link.openInNewTab ? '_blank' : undefined}
                          rel={link.openInNewTab ? 'noreferrer' : undefined}
                          className="text-sand/50 hover:text-gold text-sm transition-colors"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className="text-sand/50 hover:text-gold text-sm transition-colors">
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="divider-gold mb-6" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sand/30 text-xs">
          <p>© {new Date().getFullYear()} {settings.brand.name}. All rights reserved.</p>
          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-right">
            {settings.contact.supportPhone ? <span>{settings.contact.supportPhone}</span> : null}
            {settings.contact.supportEmail ? <span>{settings.contact.supportEmail}</span> : null}
            {settings.contact.address ? <span>{settings.contact.address}</span> : null}
          </div>
        </div>
      </div>
    </footer>
  )
}
