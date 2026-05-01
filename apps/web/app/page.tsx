import { Suspense } from 'react'
import HeroSection from '@/components/home/HeroSection'
import FeaturedHotels from '@/components/home/FeaturedHotels'
import FeaturedAttractions from '@/components/home/FeaturedAttractions'
import HowItWorks from '@/components/home/HowItWorks'
import WhyDuneTrip from '@/components/home/WhyDuneTrip'
import HomeReviews from '@/components/home/HomeReviews'
import { SkeletonGrid } from '@/components/ui/SkeletonLoader'
import {
  getDefaultHomePageContent,
  getHomePageContent,
  getPublicSiteSettings,
} from '@/services/siteContentService'
import type { Metadata } from 'next'

type PageSection = {
  sectionKey?: string
  eyebrow?: string
  title?: string
  subtitle?: string
  items?: Array<{
    title?: string
    description?: string
    icon?: string
    badge?: string
    isVisible?: boolean
    sortOrder?: number
  }>
  stats?: Array<{
    label?: string
    value?: string
    isVisible?: boolean
    sortOrder?: number
  }>
  ctaPrimary?: {
    label?: string
    href?: string
  }
  ctaSecondary?: {
    label?: string
    href?: string
  }
}

function getSection(sections: PageSection[], fallbackSections: PageSection[], sectionKey: string) {
  return sections.find(section => section.sectionKey === sectionKey)
    ?? fallbackSections.find(section => section.sectionKey === sectionKey)
    ?? null
}

function sortVisible<T extends { isVisible?: boolean; sortOrder?: number }>(items: T[] = []) {
  return items
    .filter(item => item.isVisible !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
}

export async function generateMetadata(): Promise<Metadata> {
  const [siteSettings, homePage] = await Promise.all([
    getPublicSiteSettings(),
    getHomePageContent(),
  ])
  const seo = homePage.seo ?? {}
  const brand = siteSettings.brand.name ?? 'DuneTrip'

  return {
    title: seo.title ?? homePage.title ?? brand,
    description:
      seo.description ??
      'Pre-book luxury airport transfers, explore Dubai hotels and attractions. Your premium Dubai travel companion.',
    keywords: seo.keywords?.length ? seo.keywords : siteSettings.seoDefaults.keywords,
    openGraph: {
      title: seo.title ?? homePage.title ?? brand,
      description:
        seo.description ??
        'Pre-book luxury airport transfers and explore the best of Dubai.',
      images: seo.openGraphImage ? [seo.openGraphImage] : undefined,
    },
  }
}

export default async function HomePage() {
  const [siteSettings, homePage] = await Promise.all([
    getPublicSiteSettings(),
    getHomePageContent(),
  ])

  const fallbackHomePage = getDefaultHomePageContent()
  const sections = homePage.sections as PageSection[]
  const fallbackSections = fallbackHomePage.sections as PageSection[]

  const heroSection = getSection(sections, fallbackSections, 'hero')
  const howItWorksSection = getSection(sections, fallbackSections, 'how-it-works')
  const featuredHotelsSection = getSection(sections, fallbackSections, 'featured-hotels')
  const featuredAttractionsSection = getSection(sections, fallbackSections, 'featured-attractions')
  const whySection = getSection(sections, fallbackSections, 'why-dunetrip')
  const ctaSection = getSection(sections, fallbackSections, 'homepage-cta')
  const fallbackHeroSection = getSection(fallbackSections, fallbackSections, 'hero')
  const fallbackHowItWorksSection = getSection(fallbackSections, fallbackSections, 'how-it-works')
  const fallbackWhySection = getSection(fallbackSections, fallbackSections, 'why-dunetrip')

  const heroStatsSource = sortVisible(heroSection?.stats)
  const heroCityHintsSource = sortVisible(heroSection?.items)
  const howStepsSource = sortVisible(howItWorksSection?.items)
  const whyFeaturesSource = sortVisible(whySection?.items)

  const heroStats = (heroStatsSource.length > 0 ? heroStatsSource : sortVisible(fallbackHeroSection?.stats)).map(item => ({
    value: item.value ?? '',
    label: item.label ?? '',
  }))

  const heroCityHints = (heroCityHintsSource.length > 0 ? heroCityHintsSource : sortVisible(fallbackHeroSection?.items))
    .map(item => item.title ?? '')
    .filter(Boolean)
  const howSteps = (howStepsSource.length > 0 ? howStepsSource : sortVisible(fallbackHowItWorksSection?.items)).map(item => ({
    step: item.badge ?? '',
    icon: item.icon ?? '•',
    title: item.title ?? '',
    description: item.description ?? '',
  }))
  const whyFeatures = (whyFeaturesSource.length > 0 ? whyFeaturesSource : sortVisible(fallbackWhySection?.items)).map(item => ({
    icon: item.icon ?? '•',
    title: item.title ?? '',
    description: item.description ?? '',
  }))

  return (
    <div className="min-h-screen bg-navy">
      <HeroSection
        content={{
          badge: heroSection?.eyebrow ?? fallbackHeroSection?.eyebrow ?? 'Pre-scheduled luxury transfers across Dubai',
          title: heroSection?.title ?? fallbackHeroSection?.title ?? 'Your Journey Through Dubai\nStarts Here',
          subtitle: heroSection?.subtitle ?? fallbackHeroSection?.subtitle ?? 'Airport transfers, city rides, luxury hotels and iconic attractions - all in one place.',
          cityHints: heroCityHints,
          stats: heroStats,
        }}
        transferConfig={{
          rideCategories: siteSettings.transferConfig.rideCategories,
          airportDirections: siteSettings.transferConfig.airportDirections,
          passengerOptions: siteSettings.transferConfig.passengerOptions,
          minimumAdvanceHours: siteSettings.transferConfig.minimumAdvanceHours,
          helperText: siteSettings.transferConfig.helperText,
        }}
      />

      <HowItWorks
        eyebrow={howItWorksSection?.eyebrow}
        title={howItWorksSection?.title}
        steps={howSteps}
      />

      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-gold text-sm tracking-widest uppercase font-semibold mb-3">
            {featuredHotelsSection?.eyebrow ?? 'Luxury Accommodations'}
          </p>
          <h2 className="font-display text-display-lg text-sand">
            {featuredHotelsSection?.title ?? 'Featured Hotels'}
          </h2>
          <p className="text-sand/50 mt-3 max-w-xl mx-auto">
            {featuredHotelsSection?.subtitle ?? 'Handpicked luxury hotels across Dubai. Book a transfer directly to any property.'}
          </p>
        </div>
        <Suspense fallback={<SkeletonGrid count={6} />}>
          <FeaturedHotels
            ctaLabel={featuredHotelsSection?.ctaPrimary?.label ?? 'Explore All Hotels'}
            ctaHref={featuredHotelsSection?.ctaPrimary?.href ?? '/hotels'}
          />
        </Suspense>
      </section>

      <div className="divider-gold mx-8 lg:mx-24" />

      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-gold text-sm tracking-widest uppercase font-semibold mb-3">
            {featuredAttractionsSection?.eyebrow ?? 'Must-See Experiences'}
          </p>
          <h2 className="font-display text-display-lg text-sand">
            {featuredAttractionsSection?.title ?? 'Top Attractions'}
          </h2>
          <p className="text-sand/50 mt-3 max-w-xl mx-auto">
            {featuredAttractionsSection?.subtitle ?? "From the Burj Khalifa to desert safaris - explore Dubai's best with seamless transfers."}
          </p>
        </div>
        <Suspense fallback={<SkeletonGrid count={6} />}>
          <FeaturedAttractions
            ctaLabel={featuredAttractionsSection?.ctaPrimary?.label ?? 'Explore All Attractions'}
            ctaHref={featuredAttractionsSection?.ctaPrimary?.href ?? '/attractions'}
          />
        </Suspense>
      </section>

      <HomeReviews />
      
      <WhyDuneTrip
        eyebrow={whySection?.eyebrow}
        title={whySection?.title}
        features={whyFeatures}
        ctaTitle={ctaSection?.title}
        ctaSubtitle={ctaSection?.subtitle}
        primaryAction={{
          label: ctaSection?.ctaPrimary?.label ?? 'Book a Transfer Now',
          href: ctaSection?.ctaPrimary?.href ?? '/transfers/book',
        }}
        secondaryAction={{
          label: ctaSection?.ctaSecondary?.label ?? 'Plan My Trip with AI',
          href: ctaSection?.ctaSecondary?.href ?? '/trip-planner',
        }}
      />
    </div>
  )
}
