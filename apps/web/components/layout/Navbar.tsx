import { getPublicSiteSettings } from '@/services/siteContentService'
import NavbarClient from './NavbarClient'

export default async function Navbar() {
  const settings = await getPublicSiteSettings()
  const fallbackLinks = [
    { label: 'Fleet', href: '/fleet', sortOrder: 3, isVisible: true },
    { label: 'Airports', href: '/airports', sortOrder: 4, isVisible: true },
    { label: 'About', href: '/about', sortOrder: 90, isVisible: true },
    { label: 'Help', href: '/help', sortOrder: 91, isVisible: true },
  ]

  const headerLinks = [...settings.navigation.headerLinks, ...fallbackLinks]
    .filter(link => link.isVisible !== false)
    .reduce((acc, link) => {
      if (acc.some(existing => existing.href === link.href)) return acc
      acc.push(link)
      return acc
    }, [] as typeof settings.navigation.headerLinks)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))

  return (
    <NavbarClient
      brandName={settings.brand.name}
      shortName={settings.brand.shortName ?? 'DT'}
      tagline={settings.brand.tagline ?? 'Ride • Stay • Explore Dubai'}
      logoUrl={settings.brand.logoUrl}
      headerLinks={headerLinks}
    />
  )
}
