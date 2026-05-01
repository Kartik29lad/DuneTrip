import dbConnect from '../../../middleware/dbConnect'
import { ValidationError } from '../../../middleware/errorHandler'
import { resolveMediaRef } from './mediaService'
import { unstable_cache as cache, revalidateTag } from 'next/cache'
import SiteSettings from '../../../models/SiteSettings'
import SitePage from '../../../models/SitePage'
// import MediaAsset from '../../../models/MediaAsset'


export interface SiteLinkItem {
  label: string
  href: string
  openInNewTab?: boolean
  isVisible?: boolean
  sortOrder?: number
}

export interface SiteSocialLink extends SiteLinkItem {
  platform: string
}

export interface SiteFooterGroup {
  title: string
  links: SiteLinkItem[]
  sortOrder?: number
  isVisible?: boolean
}

export interface SiteSelectOption<TValue = string | number> {
  value: TValue
  label: string
  description?: string
  isEnabled?: boolean
  sortOrder?: number
}

export interface SiteRideCategory {
  id: string
  label: string
  description?: string
  isEnabled?: boolean
  sortOrder?: number
}

export interface PublicSiteSettings {
  siteKey: string
  brand: {
    name: string
    shortName?: string
    tagline?: string
    logoUrl?: string
    siteUrl?: string
  }
  contact: {
    supportEmail?: string
    supportPhone?: string
    whatsapp?: string
    address?: string
    businessHours?: string
    socials: SiteSocialLink[]
  }
  navigation: {
    headerLinks: SiteLinkItem[]
    footerGroups: SiteFooterGroup[]
    legalLinks: SiteLinkItem[]
  }
  seoDefaults: {
    title?: string
    description?: string
    keywords: string[]
    openGraphImage?: string
    twitterHandle?: string
    canonicalUrl?: string
    robotsEnabled?: boolean
    sitemapEnabled?: boolean
    analytics?: {
      gaId?: string
      metaPixelId?: string
      tiktokId?: string
    }
  }
  transferConfig: {
    minimumAdvanceHours: number
    rideCategories: SiteRideCategory[]
    airportDirections: SiteSelectOption[]
    childSeatOptions: SiteSelectOption[]
    supportedCurrencies: SiteSelectOption[]
    passengerOptions: SiteSelectOption<number>[]
    passengerLimit: number
    luggageLimit: number
    promoEnabled: boolean
    promoPlaceholder?: string
    helperText?: string
    meetAndGreetImageUrl?: string
    extraLuggageImageUrl?: string
    bookingUX?: {
      placeholders?: {
        pickup?: string
        dropoff?: string
        date?: string
        passengers?: string
      }
      validationMessages?: {
        requiredPickup?: string
        requiredDropoff?: string
        requiredDate?: string
        passengerLimit?: string
      }
      promoHelper?: string
      childSeatNote?: string
    }
  }
  tripPlannerConfig: {
    introTitle?: string
    introSubtitle?: string
    interests: SiteSelectOption[]
    budgets: SiteSelectOption[]
    durations: SiteSelectOption[]
    travelerOptions: SiteSelectOption[]
  }
  featureToggles?: {
    showAbout?: boolean
    showHelp?: boolean
    showLegal?: boolean
    showPromotions?: boolean
    showTripPlanner?: boolean
  }
  branding?: {
    logoLight?: string
    logoDark?: string
    favicon?: string
    ogImageDefault?: string
    heroDefaults?: Record<string, string>
  }
  contentPages?: {
    about?: { isVisible?: boolean; title?: string; summary?: string }
    help?: { isVisible?: boolean; title?: string; summary?: string }
    legal?: { isVisible?: boolean; title?: string; summary?: string }
    promotions?: { isVisible?: boolean; title?: string; summary?: string }
    tripPlanner?: { isVisible?: boolean; title?: string; summary?: string }
  }
  localization?: {
    currencyFormat?: string
    dateFormat?: string
    timeFormat?: string
    locale?: string
    timezone?: string
  }
  support?: {
    contacts?: Array<{
      label: string
      type?: 'email' | 'phone' | 'whatsapp' | 'link'
      value: string
      isVisible?: boolean
      sortOrder?: number
    }>
    whatsappTemplate?: string
  }
  authContent: {
    loginTitle?: string
    loginSubtitle?: string
    registerTitle?: string
    registerSubtitle?: string
    termsUrl?: string
    privacyUrl?: string
  }
}

export type PublicSitePageType = 'home' | 'static' | 'auth' | 'planner' | 'marketing'

export interface PublicSitePage {
  _id?: string
  pageKey: string
  pageType: PublicSitePageType
  routePath?: string
  title: string
  slug?: string
  summary?: string
  sections: Record<string, unknown>[]
  seo?: {
    title?: string
    description?: string
    keywords?: string[]
    openGraphImage?: string
  }
  status: 'draft' | 'published'
  isActive: boolean
  version: number
  publishedAt?: Date | string
  updatedBy?: string
  createdAt?: Date | string
  updatedAt?: Date | string
}

type LeanSitePageRecord = Record<string, unknown> & {
  _id?: { toString(): string } | string
}

const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  siteKey: 'default',
  brand: {
    name: 'DuneTrip',
    shortName: 'DT',
    tagline: 'Ride • Stay • Explore Dubai',
    logoUrl: '',
    siteUrl: 'https://dunetrip.ae',
  },
  branding: {
    logoLight: '',
    logoDark: '',
    favicon: '',
    ogImageDefault: '',
    heroDefaults: {},
  },
  contact: {
    supportEmail: 'Dunetrip84@gmail.com',
    supportPhone: '+91 7069135322',
    whatsapp: '+91 7069135322',
    address: 'Dubai, UAE',
    businessHours: '24/7 Support',
    socials: [
      { platform: 'instagram', label: 'Instagram', href: '#', openInNewTab: true, isVisible: true, sortOrder: 0 },
      { platform: 'x', label: 'X', href: '#', openInNewTab: true, isVisible: true, sortOrder: 1 },
      { platform: 'facebook', label: 'Facebook', href: '#', openInNewTab: true, isVisible: true, sortOrder: 2 },
    ],
  },
  navigation: {
    headerLinks: [
      { label: 'Book Transfer', href: '/transfers/book', openInNewTab: false, isVisible: true, sortOrder: 0 },
      { label: 'Hotels', href: '/hotels', openInNewTab: false, isVisible: true, sortOrder: 1 },
      { label: 'Attractions', href: '/attractions', openInNewTab: false, isVisible: true, sortOrder: 2 },
      { label: 'Fleet', href: '/fleet', openInNewTab: false, isVisible: true, sortOrder: 3 },
      { label: 'Airports', href: '/airports', openInNewTab: false, isVisible: true, sortOrder: 4 },
      { label: 'AI Planner', href: '/trip-planner', openInNewTab: false, isVisible: true, sortOrder: 5 },
      { label: 'About', href: '/about', openInNewTab: false, isVisible: true, sortOrder: 90 },
      { label: 'Help', href: '/help', openInNewTab: false, isVisible: true, sortOrder: 91 },
    ],
    footerGroups: [
      {
        title: 'Transfers',
        sortOrder: 0,
        isVisible: true,
        links: [
          { label: 'Airport Pickup', href: '/transfers/book?type=airport_to_hotel', isVisible: true, sortOrder: 0 },
          { label: 'Airport Drop-off', href: '/transfers/book?type=hotel_to_airport', isVisible: true, sortOrder: 1 },
          { label: 'Airport to Airport', href: '/transfers/book?type=airport_to_airport', isVisible: true, sortOrder: 2 },
          { label: 'To Attractions', href: '/transfers/book?type=airport_to_attraction', isVisible: true, sortOrder: 3 },
          { label: 'Price Estimate', href: '/transfers/book', isVisible: true, sortOrder: 4 },
        ],
      },
      {
        title: 'Explore',
        sortOrder: 1,
        isVisible: true,
        links: [
          { label: 'Hotels', href: '/hotels', isVisible: true, sortOrder: 0 },
          { label: 'Attractions', href: '/attractions', isVisible: true, sortOrder: 1 },
          { label: 'Fleet', href: '/fleet', isVisible: true, sortOrder: 2 },
          { label: 'Airports', href: '/airports', isVisible: true, sortOrder: 3 },
          { label: 'AI Trip Planner', href: '/trip-planner', isVisible: true, sortOrder: 4 },
        ],
      },
      {
        title: 'Support',
        sortOrder: 2,
        isVisible: true,
        links: [
          { label: 'About', href: '/about', isVisible: true, sortOrder: 0 },
          { label: 'Help Centre', href: '/help', isVisible: true, sortOrder: 0 },
          { label: 'Legal & Privacy', href: '/legal', isVisible: true, sortOrder: 1 },
          { label: 'Promotions & Corporate', href: '/promotions', isVisible: true, sortOrder: 2 },
          { label: 'Contact Us', href: 'mailto:Dunetrip84@gmail.com', isVisible: true, sortOrder: 3 },
        ],
      },
    ],
    legalLinks: [
      { label: 'Help', href: '/help', isVisible: true, sortOrder: 0 },
      { label: 'Legal', href: '/legal', isVisible: true, sortOrder: 1 },
      { label: 'Promotions', href: '/promotions', isVisible: true, sortOrder: 2 },
    ],
  },
  featureToggles: {
    showAbout: true,
    showHelp: true,
    showLegal: true,
    showPromotions: true,
    showTripPlanner: true,
  },
  seoDefaults: {
    title: 'DuneTrip | Premium Dubai Transfers, Hotels & Attractions',
    description: 'Book premium Dubai airport transfers, private rides, hotel stays, and curated attractions with DuneTrip.',
    keywords: [
      'Dubai airport transfer',
      'Dubai private driver',
      'Dubai hotels',
      'Dubai attractions',
      'Dubai travel planner',
    ],
    openGraphImage: '',
    twitterHandle: '@dunetrip',
    canonicalUrl: 'https://dunetrip.ae',
    robotsEnabled: true,
    sitemapEnabled: true,
    analytics: {},
  },
  transferConfig: {
    minimumAdvanceHours: 2,
    rideCategories: [
      { id: 'airport', label: 'Airport Transfer', description: 'From DXB, DWC, SHJ and Dubai airports', isEnabled: true, sortOrder: 0 },
      { id: 'city', label: 'City Ride', description: 'Anywhere in Dubai', isEnabled: true, sortOrder: 1 },
    ],
    airportDirections: [
      { value: 'arriving', label: 'Arriving', description: 'Airport pickup', isEnabled: true, sortOrder: 0 },
      { value: 'departing', label: 'Departing', description: 'Airport drop-off', isEnabled: true, sortOrder: 1 },
    ],
    childSeatOptions: [
      { value: 'infant_rear', label: 'Infant Seat (Rear Facing)', isEnabled: true, sortOrder: 0 },
      { value: 'toddler_front', label: 'Toddler Seat (Forward Facing)', isEnabled: true, sortOrder: 1 },
      { value: 'booster', label: 'Booster Seat', isEnabled: true, sortOrder: 2 },
    ],
    supportedCurrencies: [
      { value: 'AED', label: 'AED', isEnabled: true, sortOrder: 0 },
      { value: 'USD', label: 'USD', isEnabled: true, sortOrder: 1 },
      { value: 'EUR', label: 'EUR', isEnabled: true, sortOrder: 2 },
    ],
    passengerOptions: Array.from({ length: 14 }, (_, index) => ({
      value: index + 1,
      label: `${index + 1} Passenger${index === 0 ? '' : 's'}`,
      description: index < 4 ? 'Ideal for standard rides' : 'Best for larger groups',
      isEnabled: true,
      sortOrder: index,
    })),
    passengerLimit: 14,
    luggageLimit: 10,
    promoEnabled: true,
    promoPlaceholder: 'Promo or corporate code',
    meetAndGreetImageUrl: '',
    extraLuggageImageUrl: '',
    helperText: 'Instant confirmation · 2-hour minimum advance booking · No hidden fees',
  },
  tripPlannerConfig: {
    introTitle: 'Plan Your Dubai Trip',
    introSubtitle: 'Tell us your style, budget, and pace. We will suggest a sharper itinerary in seconds.',
    interests: [
      { value: 'luxury', label: 'Luxury', isEnabled: true, sortOrder: 0 },
      { value: 'family', label: 'Family', isEnabled: true, sortOrder: 1 },
      { value: 'adventure', label: 'Adventure', isEnabled: true, sortOrder: 2 },
      { value: 'culture', label: 'Culture', isEnabled: true, sortOrder: 3 },
      { value: 'nightlife', label: 'Nightlife', isEnabled: true, sortOrder: 4 },
      { value: 'shopping', label: 'Shopping', isEnabled: true, sortOrder: 5 },
    ],
    budgets: [
      { value: 'economy', label: 'Economy', isEnabled: true, sortOrder: 0 },
      { value: 'comfort', label: 'Comfort', isEnabled: true, sortOrder: 1 },
      { value: 'premium', label: 'Premium', isEnabled: true, sortOrder: 2 },
      { value: 'luxury', label: 'Luxury', isEnabled: true, sortOrder: 3 },
    ],
    durations: [
      { value: '1-2', label: '1-2 Days', isEnabled: true, sortOrder: 0 },
      { value: '3-4', label: '3-4 Days', isEnabled: true, sortOrder: 1 },
      { value: '5-7', label: '5-7 Days', isEnabled: true, sortOrder: 2 },
      { value: '7+', label: '7+ Days', isEnabled: true, sortOrder: 3 },
    ],
    travelerOptions: [
      { value: 'solo', label: 'Solo', isEnabled: true, sortOrder: 0 },
      { value: 'couple', label: 'Couple', isEnabled: true, sortOrder: 1 },
      { value: 'family', label: 'Family', isEnabled: true, sortOrder: 2 },
      { value: 'group', label: 'Group', isEnabled: true, sortOrder: 3 },
    ],
  },
  authContent: {
    loginTitle: 'Welcome Back',
    loginSubtitle: 'Sign in to manage your transfers and bookings',
    registerTitle: 'Create Account',
    registerSubtitle: 'Join DuneTrip for seamless Dubai transfers',
    termsUrl: '/legal',
    privacyUrl: '/legal',
  },
}

const DEFAULT_HOME_PAGE: PublicSitePage = {
  pageKey: 'home',
  pageType: 'home',
  routePath: '/',
  title: 'Homepage',
  summary: 'Default homepage content for DuneTrip.',
  status: 'published',
  isActive: true,
  version: 1,
  updatedBy: 'system',
  sections: [
    {
      sectionKey: 'hero',
      sectionType: 'hero',
      eyebrow: 'Pre-scheduled luxury transfers across Dubai',
      title: 'Your Journey Through Dubai\nStarts Here',
      subtitle: 'Airport transfers, city rides, luxury hotels and iconic attractions - all in one place.',
      items: [
        { title: 'Hotel to Attraction', sortOrder: 0, isVisible: true },
        { title: 'Hotel to Hotel', sortOrder: 1, isVisible: true },
        { title: 'Custom to Custom', sortOrder: 2, isVisible: true },
        { title: 'Attraction to Hotel', sortOrder: 3, isVisible: true },
      ],
      stats: [
        { label: 'Transfers', value: '50K+', sortOrder: 0, isVisible: true },
        { label: 'Rating', value: '4.9★', sortOrder: 1, isVisible: true },
        { label: 'Support', value: '24/7', sortOrder: 2, isVisible: true },
      ],
      isVisible: true,
      sortOrder: 0,
    },
    {
      sectionKey: 'how-it-works',
      sectionType: 'step-grid',
      eyebrow: 'Simple Process',
      title: 'How DuneTrip Works',
      items: [
        {
          badge: '01',
          icon: '🗓️',
          title: 'Choose Your Transfer',
          description: 'Select airport pickup, drop-off, or attraction transfer. Pick your vehicle class and date.',
          sortOrder: 0,
          isVisible: true,
        },
        {
          badge: '02',
          icon: '💰',
          title: 'Get Instant Price',
          description: 'Transparent pricing with no hidden fees. See the full breakdown before you confirm.',
          sortOrder: 1,
          isVisible: true,
        },
        {
          badge: '03',
          icon: '✅',
          title: 'Confirm and Relax',
          description: 'Receive your booking reference instantly. Your driver will be assigned and confirmed.',
          sortOrder: 2,
          isVisible: true,
        },
        {
          badge: '04',
          icon: '🚗',
          title: 'Enjoy the Ride',
          description: 'Your professional driver meets you at the exact time and location. Arrive in style.',
          sortOrder: 3,
          isVisible: true,
        },
      ],
      isVisible: true,
      sortOrder: 1,
    },
    {
      sectionKey: 'featured-hotels',
      sectionType: 'listing-intro',
      eyebrow: 'Luxury Accommodations',
      title: 'Featured Hotels',
      subtitle: 'Handpicked luxury hotels across Dubai. Book a transfer directly to any property.',
      ctaPrimary: {
        label: 'Explore All Hotels',
        href: '/hotels',
        openInNewTab: false,
      },
      dataSource: {
        entity: 'hotels',
        featuredOnly: true,
        limit: 6,
        sortBy: 'rating',
      },
      isVisible: true,
      sortOrder: 2,
    },
    {
      sectionKey: 'featured-attractions',
      sectionType: 'listing-intro',
      eyebrow: 'Must-See Experiences',
      title: 'Top Attractions',
      subtitle: "From the Burj Khalifa to desert safaris - explore Dubai's best with seamless transfers.",
      ctaPrimary: {
        label: 'Explore All Attractions',
        href: '/attractions',
        openInNewTab: false,
      },
      dataSource: {
        entity: 'attractions',
        featuredOnly: true,
        limit: 6,
        sortBy: 'rating',
      },
      isVisible: true,
      sortOrder: 3,
    },
    {
      sectionKey: 'why-dunetrip',
      sectionType: 'feature-grid',
      eyebrow: 'Why Choose Us',
      title: 'The Smarter Way to Travel Dubai',
      items: [
        {
          icon: '⏰',
          title: 'Pre-Scheduled Transfers',
          description: 'No last-minute scrambles. Book in advance and arrive on time, every time.',
          sortOrder: 0,
          isVisible: true,
        },
        {
          icon: '👑',
          title: 'Luxury Fleet',
          description: 'Economy to Rolls-Royce. Every vehicle is clean, modern, and professionally maintained.',
          sortOrder: 1,
          isVisible: true,
        },
        {
          icon: '🤖',
          title: 'AI Trip Planner',
          description: 'Let our AI generate a personalised Dubai itinerary tailored to your preferences.',
          sortOrder: 2,
          isVisible: true,
        },
        {
          icon: '🗺️',
          title: 'Route Transparency',
          description: 'See your exact route on Google Maps before you book. No surprises.',
          sortOrder: 3,
          isVisible: true,
        },
        {
          icon: '🛡️',
          title: 'Safe and Verified',
          description: 'All drivers are background-checked, licensed, and rated by real travellers.',
          sortOrder: 4,
          isVisible: true,
        },
        {
          icon: '💬',
          title: '24/7 Support',
          description: 'Our team is available around the clock to assist with any request.',
          sortOrder: 5,
          isVisible: true,
        },
      ],
      isVisible: true,
      sortOrder: 4,
    },
    {
      sectionKey: 'homepage-cta',
      sectionType: 'cta-banner',
      title: 'Ready to Experience Dubai in Style?',
      subtitle: 'Join thousands of travellers who trust DuneTrip for seamless, luxurious airport transfers across Dubai.',
      ctaPrimary: {
        label: 'Book a Transfer Now',
        href: '/transfers/book',
        openInNewTab: false,
      },
      ctaSecondary: {
        label: 'Plan My Trip with AI',
        href: '/trip-planner',
        openInNewTab: false,
      },
      isVisible: true,
      sortOrder: 5,
    },
  ],
  seo: {
    title: 'DuneTrip - Ride, Stay, Explore Dubai',
    description: 'Pre-book luxury airport transfers, explore Dubai hotels and attractions. Your premium Dubai travel companion.',
    keywords: [
      'Dubai airport transfer',
      'Dubai hotel transfer',
      'luxury transport Dubai',
      'airport pickup Dubai',
    ],
  },
}

const DEFAULT_HELP_PAGE: PublicSitePage = {
  pageKey: 'help',
  pageType: 'static',
  routePath: '/help',
  title: 'Help Center & Concierge Guide',
  summary: 'Everything you need for a seamless Dubai arrival and journey.',
  status: 'published',
  isActive: true,
  version: 1,
  sections: [
    {
      sectionKey: 'hero',
      sectionType: 'hero',
      eyebrow: 'Concierge Center',
      title: 'Precision in Every Arrival',
      subtitle: 'From baggage grace periods to terminal meeting points, find everything you need for a flawless Dubai transition.',
      items: [
        { title: 'Real-time flight tracking', sortOrder: 0 },
        { title: '90-min arrival grace period', sortOrder: 1 },
        { title: 'ISO-FIX child safety', sortOrder: 2 },
      ],
      stats: [
        { label: 'Ops Room', value: '24/7', sortOrder: 0 },
        { label: 'GPS Tracking', value: 'Live', sortOrder: 1 },
      ],
      ctaPrimary: { label: 'WhatsApp Concierge', href: 'https://wa.me/917069135322' },
      ctaSecondary: { label: 'Call Support', href: 'tel:+917069135322' },
      isVisible: true,
      sortOrder: 0,
    },
    {
      sectionKey: 'meeting-points',
      sectionType: 'step-grid',
      eyebrow: 'Arrival Guide',
      title: 'Where to find your Chauffeur',
      subtitle: 'Our drivers track your landing and wait at the following specific locations.',
      items: [
        {
          badge: 'DXB T3',
          title: 'Terminal 3 arrivals',
          description: 'Exit the baggage hall and look for the "Managed Paging Area" near Exit 2, close to Costa Coffee.',
          sortOrder: 0,
          isVisible: true,
        },
        {
          badge: 'DXB T1',
          title: 'Terminal 1 arrivals',
          description: 'Follow the "Chauffeur Drive" signs to the meeting lounge just after the customs exit.',
          sortOrder: 1,
          isVisible: true,
        },
        {
          badge: 'DWC',
          title: 'Al Maktoum (DWC)',
          description: 'The driver will be waiting directly at the main arrival gate with a DuneTrip digital sign.',
          sortOrder: 2,
          isVisible: true,
        },
      ],
      isVisible: true,
      sortOrder: 1,
    },
    {
      sectionKey: 'luggage-guide',
      sectionType: 'feature-grid',
      eyebrow: 'Fleet Capacity',
      title: 'Luggage & Seating Reference',
      subtitle: 'Choose the vehicle that best fits your party and luggage requirements.',
      items: [
        { title: 'Business Sedan', description: '3 Guests • 2 Large Suitcases + 2 Handbags', icon: '🚗', sortOrder: 0 },
        { title: 'First Class', description: '2 Guests • 2 Large Suitcases + 1 Handbag', icon: '👑', sortOrder: 1 },
        { title: 'Premium SUV', description: '6 Guests • 5 Large Suitcases + 4 Handbags', icon: '🚙', sortOrder: 2 },
        { title: 'Luxury Van', description: '7-10 Guests • 10 Large Suitcases', icon: '🚐', sortOrder: 3 },
      ],
      isVisible: true,
      sortOrder: 2,
    },
    {
      sectionKey: 'faq',
      sectionType: 'faq',
      eyebrow: 'Expert Assistance',
      title: 'Frequently Asked Questions',
      faqs: [
        { question: 'What if my flight is delayed?', answer: 'We monitor every flight in real-time. If your flight is early or delayed, your chauffeur will automatically adjust the pickup time without any extra charge or action needed from you.', sortOrder: 0 },
        { question: 'How long will the driver wait for me?', answer: 'For airport arrivals, we offer a industry-leading 90-minute grace period from the moment your flight lands, giving you ample time for immigration and luggage.', sortOrder: 1 },
        { question: 'Is the pricing inclusive of all fees?', answer: 'Yes. Our quotes include all tolls (Salik), airport parking fees, and VAT. There are no surprise charges on the road.', sortOrder: 2 },
        { question: 'Are child seats mandatory in Dubai?', answer: 'Yes, UAE law requires child seats for children under 4. We provide ISO-FIX infant, toddler, and booster seats free of charge—please specify during booking.', sortOrder: 3 },
        { question: 'Can I book a driver for the whole day?', answer: 'Absolutely. We offer hourly-charter services for shopping trips, city tours, or business meetings. Contact our concierge via WhatsApp for a custom quote.', sortOrder: 4 },
        { question: 'Do you offer transfers to other Emirates?', answer: 'Yes, we provide luxury transfers to Abu Dhabi, Sharjah, Ras Al Khaimah, and all other Emirates from Dubai.', sortOrder: 5 },
        { question: 'Can I change my pickup time last minute?', answer: 'Modifications are free up to 4 hours before pickup. Within 4 hours, please contact our 24/7 hotline for immediate assistance.', sortOrder: 6 },
        { question: 'Does the driver speak English?', answer: 'Every DuneTrip Chauffeur is fluent in English and trained in premium guest etiquette to ensure a smooth, professional experience.', sortOrder: 7 },
        { question: 'Are your vehicles insured?', answer: 'All our vehicles and passengers are covered by comprehensive premium commercial insurance as per UAE RTA regulations.', sortOrder: 8 },
        { question: 'Can I pay the driver in cash?', answer: 'To ensure seamless journeys, all payments are managed through our secure online platform or corporate accounts before the ride starts.', sortOrder: 9 },
      ],
      isVisible: true,
      sortOrder: 3,
    },
    {
      sectionKey: 'help-cta',
      sectionType: 'cta-banner',
      title: 'Still have questions?',
      subtitle: 'Our 24/7 Concierge team is standing by to assist with custom itineraries or urgent changes.',
      ctaPrimary: { label: 'WhatsApp Us', href: 'https://wa.me/917069135322' },
      ctaSecondary: { label: 'Email Support', href: 'mailto:Dunetrip84@gmail.com' },
      isVisible: true,
      sortOrder: 4,
    },
  ],
  seo: {
    title: 'DuneTrip Help Center | Dubai Travel Concierge',
    description: 'Find detailed airport meeting points, flight tracking info, luggage guides, and answers to all Dubai transfer questions.',
  },
}

const DEFAULT_ABOUT_PAGE: PublicSitePage = {
  pageKey: 'about',
  pageType: 'static',
  routePath: '/about',
  title: 'Our Story | The DuneTrip Standard',
  summary: 'Defining luxury travel in Dubai since inception. We don’t just drive; we host.',
  status: 'published',
  isActive: true,
  version: 1,
  sections: [
    {
      sectionKey: 'about-hero',
      sectionType: 'hero',
      eyebrow: 'Our Philosophy',
      title: 'The Perfect First Impression of Dubai',
      subtitle:
        'We believe the first 20 minutes of your journey define your entire stay. DuneTrip was built to ensure those minutes are flawless, silent, and exceptionally comfortable.',
      image: {
        url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1600&q=80',
      },
      items: [
        { title: '24/7 Concierge Center', sortOrder: 0 },
        { title: 'Gold-Standard Etiquette', sortOrder: 1 },
        { title: 'Real-time Ops Monitoring', sortOrder: 2 },
        { title: 'Sustainable Luxury Fleet', sortOrder: 3 },
      ],
      stats: [
        { label: 'Transfers Completed', value: '85K+', note: 'Since 2022' },
        { label: 'Guest Rating', value: '4.9★', note: 'Verified feedback' },
        {
          label: 'Response Time',
          value: '< 4 min',
          note: 'Average chat response',
        },
      ],
      ctaPrimary: { label: 'Book a Journey', href: '/transfers/book' },
      ctaSecondary: { label: 'Explore Fleet', href: '/fleet' },
      isVisible: true,
      sortOrder: 0,
    },
    {
      sectionKey: 'about-standards',
      sectionType: 'feature-grid',
      eyebrow: 'Unmatched Quality',
      title: 'Chauffeur Partners, Not Just Drivers',
      subtitle: 'Every driver in our network undergoes a rigorous "Gold Standard" certification program before meeting their first guest.',
      items: [
        {
          icon: '🛡️',
          title: '3-Layer Background Check',
          description: 'Verified licensing, clean criminal record, and health certification.',
          sortOrder: 0,
        },
        {
          icon: '👔',
          title: 'Etiquette Excellence',
          description: 'Multilingual proficiency and training in high-end hospitality service.',
          sortOrder: 1,
        },
        {
          icon: '🗺️',
          title: 'Local Context Experts',
          description: 'In-depth knowledge of Dubai’s peak hours, shortcuts, and landmarks.',
          sortOrder: 2,
        },
        {
          icon: '📱',
          title: 'Digital Connectivity',
          description: 'Full integration with our Ops Room for proactive traffic adjustments.',
          sortOrder: 3,
        },
      ],
      isVisible: true,
      sortOrder: 1,
    },
    {
      sectionKey: 'about-fleet-vision',
      sectionType: 'rich-text',
      title: 'Evolving Luxury & Sustainability',
      subtitle: 'Innovation that respects the environment',
      body: 'DuneTrip is committed to transitioning 40% of our fleet to electric and hybrid luxury vehicles by 2030. From the ultra-silent **Mercedes EQS** to the performance-driven **Tesla Model X**, we are redefining what "clean travel" feels like in the Emirates.',
      isVisible: true,
      sortOrder: 2,
    },
    {
      sectionKey: 'about-timeline',
      sectionType: 'timeline',
      eyebrow: 'Our Evolution',
      title: 'Building a Legacy of Arrivals',
      subtitle: 'From a single black sedan to Dubai’s most trusted concierge network.',
      timeline: [
        {
          date: '2022',
          title: 'The First Journey',
          description: 'Launched with a small fleet of 10 S-Classes and a commitment to 100% punctuality.',
          sortOrder: 0,
        },
        {
          date: '2023',
          title: 'Concierge Core',
          description: 'Establishment of our 24/7 Operations Hub to monitor every flight landing in the UAE.',
          sortOrder: 1,
        },
        {
          date: '2024',
          title: 'The Tech Leap',
          description: 'Introduction of AI-assisted trip planning integrated with private chauffeurs.',
          sortOrder: 2,
        },
      ],
      isVisible: true,
      sortOrder: 3,
    },
    {
      sectionKey: 'about-cta',
      sectionType: 'cta-banner',
      title: 'Experience the DuneTrip Standard',
      subtitle: 'Join thousands of families and executives who start their Dubai stay with the ultimate peace of mind.',
      ctaPrimary: { label: 'Schedule My Arrival', href: '/transfers/book' },
      isVisible: true,
      sortOrder: 4,
    },
  ],
  seo: {
    title: 'About DuneTrip | Luxury Dubai Chauffeur & Consierge',
    description: 'The story of DuneTrip: How we defined the new standard for luxury airport transfers and private travel in Dubai.',
    keywords: ['Dubai luxury transfers', 'DuneTrip story', 'premium chauffeur Dubai', 'about dunetrip'],
  },
}

const DEFAULT_LEGAL_PAGE: PublicSitePage = {
  pageKey: 'legal',
  pageType: 'static',
  routePath: '/legal',
  title: 'Legal',
  summary: 'Terms, privacy, and cookie information for DuneTrip users.',
  status: 'published',
  isActive: true,
  version: 1,
  sections: [
    {
      sectionKey: 'hero',
      sectionType: 'hero',
      eyebrow: 'Legal',
      title: 'Terms, Privacy & Cookies',
      subtitle: 'Everything you need to know about how we handle bookings and data.',
      isVisible: true,
      sortOrder: 0,
    },
    {
      sectionKey: 'terms',
      sectionType: 'rich-text',
      title: 'Terms of Service',
      body: 'DuneTrip operates as a pre-booked chauffeur service within the UAE. All transfers must be scheduled at least two hours ahead. Users must provide accurate flight or hotel information and cooperate with the driver. Misuse, fraudulent information, or repeated cancellations may lead to account suspension.',
      isVisible: true,
      sortOrder: 1,
    },
    {
      sectionKey: 'privacy',
      sectionType: 'rich-text',
      title: 'Privacy Policy',
      body: 'We collect trip details, passenger names, contact information, and payment references purely to deliver our services and comply with local regulations. Data is encrypted at rest, shared only with our vetted drivers and partners, and never sold. You may request data deletion at any time via support.',
      isVisible: true,
      sortOrder: 2,
    },
    {
      sectionKey: 'cookies',
      sectionType: 'rich-text',
      title: 'Cookies & Tracking',
      body: 'Essential cookies power authentication, preferences, and bookings. Non-essential cookies help us understand usage patterns through analytics and marketing. You can disable non-essential cookies using your browser settings, but some features may be limited.',
      isVisible: true,
      sortOrder: 3,
    },
  ],
  seo: {
    title: 'DuneTrip Terms and Policies',
    description: 'Terms of service, privacy notice, and cookie policy for DuneTrip transfers.',
  },
}

const DEFAULT_PROMOTIONS_PAGE: PublicSitePage = {
  pageKey: 'promotions',
  pageType: 'marketing',
  routePath: '/promotions',
  title: 'Promotions',
  summary: 'Seasonal offers and corporate programs.',
  status: 'published',
  isActive: true,
  version: 1,
  sections: [
    {
      sectionKey: 'hero',
      sectionType: 'hero',
      eyebrow: 'Offers',
      title: 'Promotions & Corporate Deals',
      subtitle: 'Unlock discounts, book return transfers, or enable business invoicing.',
      isVisible: true,
      sortOrder: 0,
    },
    {
      sectionKey: 'promo-list',
      sectionType: 'promo-list',
      eyebrow: 'Current Offers',
      title: 'Limited-time codes',
      promotions: [
        { title: 'Return Ride Offer', detail: 'Book a return within 24 hours and get 10% off the second leg.', code: 'RETURN10', sortOrder: 0 },
        { title: 'Corporate Billing', detail: 'Enable monthly invoicing for your company transfers.', code: 'CORP', sortOrder: 1 },
        { title: 'New Customer Welcome', detail: 'Save AED 20 on your first transfer with DUNE20.', code: 'DUNE20', sortOrder: 2 },
      ],
      isVisible: true,
      sortOrder: 1,
    },
  ],
  seo: {
    title: 'DuneTrip Promotions',
    description: 'Seasonal promos, corporate billing, and return ride codes for Dubai transfers.',
  },
}

const DEFAULT_TRIP_PLANNER_PAGE: PublicSitePage = {
  pageKey: 'trip-planner',
  pageType: 'planner',
  routePath: '/trip-planner',
  title: 'Trip Planner',
  summary: 'AI-generated itineraries for Dubai travelers.',
  status: 'published',
  isActive: true,
  version: 1,
  sections: [
    {
      sectionKey: 'hero',
      sectionType: 'hero',
      eyebrow: 'AI Trip Planner',
      title: 'Plan Your Dubai Trip',
      subtitle: 'Tell us your interests, budget, and pace. We will craft a sharper itinerary in seconds.',
      items: [
        { title: 'Luxury', sortOrder: 0 },
        { title: 'Culture', sortOrder: 1 },
        { title: 'Adventure', sortOrder: 2 },
        { title: 'Nightlife', sortOrder: 3 },
      ],
      isVisible: true,
      sortOrder: 0,
    },
    {
      sectionKey: 'step-grid',
      sectionType: 'step-grid',
      eyebrow: 'How it works',
      title: 'Just three steps to your itinerary',
      items: [
        { badge: '01', title: 'Pick what you love', description: 'Select interests, budget, and travelers.', sortOrder: 0 },
        { badge: '02', title: 'Let AI craft the plan', description: 'We blend transfers, hotels, and activities.', sortOrder: 1 },
        { badge: '03', title: 'Book with confidence', description: 'Choose transfers or hotels directly from your itinerary.', sortOrder: 2 },
      ],
      isVisible: true,
      sortOrder: 1,
    },
  ],
  seo: {
    title: 'DuneTrip AI Trip Planner',
    description: 'Personalised Dubai itineraries generated with OpenAI.',
  },
}

const FALLBACK_SITE_PAGES: Record<string, PublicSitePage> = {
  '/help': DEFAULT_HELP_PAGE,
  '/legal': DEFAULT_LEGAL_PAGE,
  '/promotions': DEFAULT_PROMOTIONS_PAGE,
  '/trip-planner': DEFAULT_TRIP_PLANNER_PAGE,
  '/about': DEFAULT_ABOUT_PAGE,
}

export function getDefaultSitePage(identifier?: string | null): PublicSitePage | undefined {
  const normalized = normalizeRoutePath(identifier)
  if (!normalized) return undefined
  return FALLBACK_SITE_PAGES[normalized]
}

function normalizeRoutePath(routePath?: string | null) {
  if (!routePath) return undefined
  const trimmed = routePath.trim()
  if (!trimmed) return undefined
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

function normalizeSitePage(page: LeanSitePageRecord): PublicSitePage {
  const normalizedSections = Array.isArray((page as { sections?: unknown[] }).sections)
    ? ((page as { sections: Record<string, unknown>[] }).sections).map(section => {
        const copy: Record<string, unknown> = { ...section }
        if ('image' in copy) copy.image = resolveMediaRef(copy.image as any)

        if (Array.isArray(copy.items)) {
          copy.items = (copy.items as Record<string, unknown>[]).map(item => ({
            ...item,
            image: 'image' in item ? resolveMediaRef((item as any).image) : undefined,
          }))
        }

        if (Array.isArray(copy.promotions)) {
          copy.promotions = (copy.promotions as Record<string, unknown>[]).map(item => ({
            ...item,
            image: 'image' in item ? resolveMediaRef((item as any).image) : undefined,
          }))
        }

        if (Array.isArray(copy.faqs)) {
          copy.faqs = (copy.faqs as Record<string, unknown>[]).map(item => ({
            ...item,
          }))
        }

        return copy
      })
    : []

  return {
    ...page,
    _id: page._id ? String(page._id) : undefined,
    sections: normalizedSections,
  } as PublicSitePage
}

export function getDefaultSiteSettings(): PublicSiteSettings {
  return DEFAULT_SITE_SETTINGS
}

export function getDefaultHomePageContent(): PublicSitePage {
  return DEFAULT_HOME_PAGE
}

function isObject(item: any): item is Record<string, any> {
  return (item && typeof item === 'object' && !Array.isArray(item))
}

function deepMerge(target: any, source: any): any {
  if (!source) return target
  if (!target) return source
  
  const output = { ...target }
  
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      if (isObject(source[key])) {
        if (!(key in target)) {
          Object.assign(output, { [key]: source[key] })
        } else {
          output[key] = deepMerge(target[key], source[key])
        }
      } else {
        Object.assign(output, { [key]: source[key] })
      }
    })
  }
  
  return output
}

const getCachedPublicSiteSettings = cache(
  async (): Promise<PublicSiteSettings> => {
    await dbConnect()
    const RideType = (await import('../../../models/RideType')).default
    const Vehicle = (await import('../../../models/Vehicle')).default

    const settingsDoc = await SiteSettings.findOne({ siteKey: 'default' }).lean()
    
    // Deep merge defaults with database records to ensure no empty fields unless explicitly overridden
    const settings = deepMerge(
      DEFAULT_SITE_SETTINGS, 
      settingsDoc ?? {}
    ) as PublicSiteSettings

    return settings
  },
  ['site-settings'],
  { revalidate: 1, tags: ['site-settings'] }
)

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  return getCachedPublicSiteSettings()
}

function validateSiteSettings(input: Partial<PublicSiteSettings>) {
  const errors: Record<string, string[]> = {}

  const add = (field: string, message: string) => {
    if (!errors[field]) errors[field] = []
    errors[field].push(message)
  }

  if (!input.brand?.name || !String(input.brand.name).trim()) {
    add('brand.name', 'Brand name is required')
  }

  const isNonNegative = (val: unknown) =>
    typeof val === 'number' && Number.isFinite(val) && val >= 0

  const transfer = input.transferConfig
  if (transfer) {
    if (transfer.minimumAdvanceHours !== undefined && !isNonNegative(transfer.minimumAdvanceHours)) {
      add('transferConfig.minimumAdvanceHours', 'Must be a non-negative number')
    }
    if (transfer.passengerLimit !== undefined && !isNonNegative(transfer.passengerLimit)) {
      add('transferConfig.passengerLimit', 'Must be a non-negative number')
    }
    if (transfer.luggageLimit !== undefined && !isNonNegative(transfer.luggageLimit)) {
      add('transferConfig.luggageLimit', 'Must be a non-negative number')
    }
  }

  const isArray = Array.isArray
  if (input.navigation?.headerLinks && !isArray(input.navigation.headerLinks)) {
    add('navigation.headerLinks', 'Must be an array')
  }
  if (input.navigation?.footerGroups && !isArray(input.navigation.footerGroups)) {
    add('navigation.footerGroups', 'Must be an array')
  }

  if (Object.keys(errors).length) {
    throw new ValidationError('Site settings validation failed', errors)
  }
}

export async function savePublicSiteSettings(data: PublicSiteSettings): Promise<PublicSiteSettings> {
  await dbConnect()

  validateSiteSettings(data)

  const payload: PublicSiteSettings = {
    ...DEFAULT_SITE_SETTINGS,
    ...data,
    siteKey: 'default',
  }

  const settings = await SiteSettings.findOneAndUpdate(
    { siteKey: 'default' },
    payload,
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  ).lean()

  revalidateTag('site-settings')
  revalidateTag('site-page')
  revalidateTag('home-page')

  return (settings ?? payload) as PublicSiteSettings
}

/**
 * Ensures that the core default pages (Home, About, Help, etc.) exist in the database.
 * This is used to "bootstrap" the admin panel so user sees all pages immediately.
 */
export async function ensureDefaultPagesExist(): Promise<void> {
  await dbConnect()

  const defaultPages = [
    DEFAULT_HOME_PAGE,
    ...Object.values(FALLBACK_SITE_PAGES)
  ]

  for (const page of defaultPages) {
    const existing = await SitePage.findOne({ pageKey: page.pageKey }).select('_id').lean()
    if (!existing) {
      console.log(`[SiteContent] Seeding default page: ${page.pageKey}`)
      const payload = {
        ...page,
        status: 'published',
        isActive: true,
        version: 1,
        // Ensure slug is set for static/marketing pages
        slug: page.slug || (page.pageKey !== 'home' ? page.pageKey : undefined),
      }
      await SitePage.create(payload)
    }
  }
}

const cachedListPublicSitePages = cache(
  async (serialized: string): Promise<PublicSitePage[]> => {
    const options = JSON.parse(serialized) as {
      pageType?: PublicSitePageType
      pageKey?: string
      routePath?: string
      limit?: number
    }

    await dbConnect()

    const query: Record<string, unknown> = {
      status: 'published',
      isActive: true,
    }

    if (options.pageType) query.pageType = options.pageType
    if (options.pageKey) query.pageKey = options.pageKey.trim().toLowerCase()
    if (options.routePath) query.routePath = normalizeRoutePath(options.routePath)

    let request = SitePage.find(query).sort({ updatedAt: -1, pageKey: 1 })
    if (options.limit && options.limit > 0) {
      request = request.limit(Math.min(options.limit, 100))
    }

    const pages = await request.lean()
    return (pages as LeanSitePageRecord[]).map(normalizeSitePage)
  },
  ['site-pages'],
  { revalidate: 300, tags: ['site-page'] }
)

export async function listPublicSitePages(options: {
  pageType?: PublicSitePageType
  pageKey?: string
  routePath?: string
  limit?: number
} = {}): Promise<PublicSitePage[]> {
  return cachedListPublicSitePages(JSON.stringify(options ?? {}))
}

const cachedGetPublicSitePage = cache(
  async (key: string): Promise<PublicSitePage | null> => {
    const trimmed = key.trim().toLowerCase()
    if (!trimmed) return null

    await dbConnect()

    const pageKey = trimmed.startsWith('/') ? trimmed.slice(1) : trimmed
    const routePath = normalizeRoutePath(trimmed)

    const page = await SitePage.findOne({
      status: 'published',
      isActive: true,
      $or: [
        { pageKey },
        { slug: pageKey },
        { routePath },
      ],
    }).lean()

    if (!page) {
      return getDefaultSitePage(routePath ?? pageKey) ?? null
    }

    return normalizeSitePage(page as LeanSitePageRecord)
  },
  ['site-page-single'],
  { revalidate: 300, tags: ['site-page'] }
)

export async function getPublicSitePage(identifier: string): Promise<PublicSitePage | null> {
  return cachedGetPublicSitePage(identifier)
}

const cachedGetHomePageContent = cache(
  async (): Promise<PublicSitePage> => {
    await dbConnect()

    const homePage = await SitePage.findOne({
      status: 'published',
      isActive: true,
      $or: [
        { pageKey: 'home' },
        { slug: 'home' },
        { routePath: '/' },
      ],
    }).lean()

    if (!homePage) {
      return DEFAULT_HOME_PAGE
    }

    return normalizeSitePage(homePage as LeanSitePageRecord)
  },
  ['home-page'],
  { revalidate: 300, tags: ['home-page', 'site-page'] }
)

export async function getHomePageContent(): Promise<PublicSitePage> {
  return cachedGetHomePageContent()
}
