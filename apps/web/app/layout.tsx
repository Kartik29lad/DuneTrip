import type { Metadata } from 'next'
import '../styles/globals.css'
import AppProviders from '@/components/providers/AppProviders'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ContactConcierge from '@/components/site/ContactConcierge'
import ToastContainer from '@/components/ui/ToastContainer'
import { getPublicSiteSettings } from '@/services/siteContentService'
import { headers } from 'next/headers'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSiteSettings()
  const seo = settings.seoDefaults ?? {}
  const brandName = settings.brand.name ?? 'DuneTrip'
  const shortName = settings.brand.shortName ?? brandName

  return {
    title: {
      default: seo.title ?? `${brandName} — Ride • Stay • Explore Dubai`,
      template: `%s | ${shortName}`,
    },
    description:
      seo.description ??
      'Pre-book luxury airport transfers, explore Dubai hotels and attractions. Your premium Dubai travel companion.',
    keywords: seo.keywords?.length
      ? seo.keywords
      : ['Dubai airport transfer', 'Dubai hotel transfer', 'luxury transport Dubai', 'airport pickup Dubai'],
    openGraph: {
      type: 'website',
      locale: 'en_AE',
      url: settings.brand.siteUrl ?? 'https://dunetrip.ae',
      siteName: brandName,
      title: seo.title ?? `${brandName} — Ride • Stay • Explore Dubai`,
      description:
        seo.description ??
        'Pre-book luxury airport transfers and explore the best of Dubai.',
      images: seo.openGraphImage ? [seo.openGraphImage] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      site: seo.twitterHandle,
      title: seo.title ?? brandName,
      description:
        seo.description ??
        'Pre-book luxury airport transfers and explore the best of Dubai.',
      images: seo.openGraphImage ? [seo.openGraphImage] : undefined,
    },
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  headers() // force dynamic for settings pull
  return (
    <html lang="en" dir="auto" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AppProviders>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <ContactConcierge />
          </div>
          <ToastContainer />
        </AppProviders>
      </body>
    </html>
  )
}
