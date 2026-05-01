import '../lib/loadEnv'
import mongoose from 'mongoose'
import SiteSettings from '../models/SiteSettings'

async function populateSettings() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      siteKey: 'public',
      brand: {
        name: 'DuneTrip',
        shortName: 'DT',
        tagline: 'The Absolute Pinnacle of Private Dubai Travel',
        siteUrl: 'https://dunetrip.ae'
      },
      contact: {
        supportEmail: 'Dunetrip84@gmail.com',
        supportPhone: '+91 7069135322',
        whatsapp: '+91 7069135322',
        address: 'Elite Business Tower, Level 42, Sheikh Zayed Road, Dubai, UAE',
        businessHours: '24/7 Concierge Service',
        socials: [
          { platform: 'instagram', label: 'Instagram', href: 'https://instagram.com/dunetrip', isVisible: true, sortOrder: 0 },
          { platform: 'linkedin', label: 'LinkedIn', href: 'https://linkedin.com/company/dunetrip', isVisible: true, sortOrder: 1 },
          { platform: 'twitter', label: 'Twitter', href: 'https://twitter.com/dunetrip', isVisible: true, sortOrder: 2 }
        ]
      },
      navigation: {
        headerLinks: [
          { label: 'Transfers', href: '/transfers', isVisible: true, sortOrder: 0 },
          { label: 'Hotels', href: '/hotels', isVisible: true, sortOrder: 1 },
          { label: 'Attractions', href: '/attractions', isVisible: true, sortOrder: 2 },
          { label: 'AI Planner', href: '/ai-trip-planner', isVisible: true, sortOrder: 3 }
        ],
        footerGroups: [
          {
            title: 'Experience',
            links: [
              { label: 'Private Transfers', href: '/transfers' },
              { label: 'Luxury Hotels', href: '/hotels' },
              { label: 'Guided Activities', href: '/attractions' }
            ],
            sortOrder: 0,
            isVisible: true
          },
          {
            title: 'Company',
            links: [
              { label: 'About Us', href: '/about' },
              { label: 'Contact', href: '/help' },
              { label: 'Join as Driver', href: '/auth/register' }
            ],
            sortOrder: 1,
            isVisible: true
          }
        ],
        legalLinks: [
          { label: 'Terms & Conditions', href: '/legal/terms' },
          { label: 'Privacy Policy', href: '/legal/privacy' }
        ]
      },
      seoDefaults: {
        title: 'DuneTrip | Dubai Luxury Transfers & Private Chauffeur Services',
        description: 'Experience the ultimate in Dubai transportation. From airport transfers to private chauffeur-driven excursions, DuneTrip offers the city\'s most elite fleet and professional service.',
        keywords: ['Dubai Luxury Transfers', 'Chauffeur Dubai', 'Airport Pickups', 'VIP Travel Dubai', 'DuneTrip'],
        openGraphImage: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=2000&auto=format&fit=crop',
        twitterHandle: '@DuneTripAE',
        canonicalUrl: 'https://dunetrip.ae',
        robotsEnabled: true,
        sitemapEnabled: true,
        analytics: {
          gaId: 'G-DUNE85TRIP'
        }
      },
      branding: {
        logoLight: 'https://res.cloudinary.com/dunetrip/image/upload/v1/assets/logo-light.png',
        logoDark: 'https://res.cloudinary.com/dunetrip/image/upload/v1/assets/logo-dark.png',
        favicon: 'https://res.cloudinary.com/dunetrip/image/upload/v1/assets/favicon.ico',
        ogImageDefault: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=2000&auto=format&fit=crop',
        heroDefaults: {
          transfer: 'https://images.unsplash.com/photo-1582650625119-3a31f8fa2699?q=80&w=2000&auto=format&fit=crop',
          hotels: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=2000&auto=format&fit=crop',
          attractions: 'https://images.unsplash.com/photo-1512413316925-fd4b93f31521?q=80&w=2000&auto=format&fit=crop',
          generic: 'https://images.unsplash.com/photo-1509059852496-f3822ae057bf?q=80&w=2000&auto=format&fit=crop'
        }
      },
      transferConfig: {
        minimumAdvanceHours: 2,
        rideCategories: [
          { id: 'business', label: 'Business Sedan', description: 'Mercedes E-Class, BMW 5 Series', isEnabled: true, sortOrder: 0 },
          { id: 'first', label: 'Luxury First Class', description: 'Mercedes S-Class, BMW 7 Series', isEnabled: true, sortOrder: 1 },
          { id: 'suv', label: 'Premium SUV', description: 'Cadillac Escalade, GMC Yukon', isEnabled: true, sortOrder: 2 },
          { id: 'van', label: 'Business Van', description: 'Mercedes V-Class', isEnabled: true, sortOrder: 3 }
        ],
        airportDirections: [
          { value: 'to_airport', label: 'To Airport', description: 'Departure flight' },
          { value: 'from_airport', label: 'From Airport', description: 'Arrival flight with meet & greet' }
        ],
        childSeatOptions: [
          { value: 'infant', label: 'Infant (0-15kg)', description: 'Rear-facing high safety' },
          { value: 'toddler', label: 'Toddler (15-36kg)', description: 'Front-facing support' }
        ],
        supportedCurrencies: [
          { value: 'AED', label: 'United Arab Emirates Dirham', description: 'Local currency' },
          { value: 'USD', label: 'US Dollar', description: 'International standard' }
        ],
        passengerOptions: [
          { value: 1, label: '1 Passenger' },
          { value: 2, label: '2 Passengers' },
          { value: 3, label: '3 Passengers' },
          { value: 4, label: '4 Passengers' },
          { value: 6, label: '6 Passengers' },
          { value: 14, label: '14 Passengers' }
        ],
        passengerLimit: 14,
        luggageLimit: 14,
        roundTripDiscountPercent: 10,
        promoEnabled: true,
        promoPlaceholder: 'ENTER CORPORATE OR LOYALTY CODE',
        helperText: 'Instant confirmation · 2-hour minimum advance booking · Elite chauffeurs only',
        meetAndGreetImageUrl: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?q=80&w=800&auto=format&fit=crop',
        extraLuggageImageUrl: 'https://images.unsplash.com/photo-1581553650912-365e638d21b0?q=80&w=800&auto=format&fit=crop',
        bookingUX: {
          placeholders: {
            pickup: 'E.g., Burj Al Arab or Terminal 3',
            dropoff: 'E.g., Palm Jumeirah or Downtown Dubai',
            date: 'Select your journey date',
            passengers: 'Select number of guests'
          },
          validationMessages: {
            requiredPickup: 'Please enter a pickup location',
            requiredDropoff: 'Please enter a destination',
            requiredDate: 'Please select a pickup time',
            passengerLimit: 'Selected vehicle cannot exceed maximum capacity'
          },
          promoHelper: 'Apply your exclusive corporate or membership code for preferred rates.',
          childSeatNote: 'Safety is our priority. ISO-FIX seats are available upon advance request.'
        }
      },
      tripPlannerConfig: {
        introTitle: 'Your Personal Dubai Architect',
        introSubtitle: 'Share your travel desires, and our AI will craft a bespoke luxury itinerary across the Emirates.',
        interests: [
          { value: 'fine_dining', label: 'Fine Dining', description: 'Michelin-starred excellence' },
          { value: 'desert_adventure', label: 'Desert Adventure', description: 'Dune bashing and private camps' },
          { value: 'luxury_shopping', label: 'Luxury Shopping', description: 'The Dubai Mall & Fashion Avenue' },
          { value: 'beach_clubs', label: 'Beach Clubs', description: 'Relaxation at the Arabian Gulf' }
        ],
        budgets: [
          { value: 'platinum', label: 'Platinum', description: 'The absolute best Dubai has to offer' },
          { value: 'gold', label: 'Gold', description: 'High-end luxury experiences' }
        ],
        durations: [
          { value: '3_days', label: '3 Days', description: 'The Dubai Sprint' },
          { value: '5_days', label: '5 Days', description: 'Deep Exploration' },
          { value: '7_days', label: '7 Days', description: 'Full Immersion' }
        ],
        travelerOptions: [
          { value: 'solo', label: 'Solo Explorer' },
          { value: 'couple', label: 'Romantic Escape' },
          { value: 'family', label: 'Family Vacation' },
          { value: 'corporate', label: 'Corporate Group' }
        ]
      },
      contentPages: {
        about: { isVisible: true, title: 'Our Story', summary: 'Defining luxury travel in Dubai since inception.' },
        help: { isVisible: true, title: 'Concierge Center', summary: 'We are here to assist with every detail of your journey.' }
      },
      authContent: {
        loginTitle: 'Welcome Back',
        loginSubtitle: 'Access your elite bookings and private chauffeur schedule.',
        registerTitle: 'Join the Vanguard',
        registerSubtitle: 'Create an account for seamless Dubai transfers.',
        termsUrl: '/legal/terms',
        privacyUrl: '/legal/privacy'
      },
      support: {
        contacts: [
          { label: 'General Inquiries', type: 'email', value: 'Dunetrip84@gmail.com', isVisible: true, sortOrder: 0 },
          { label: 'Emergency Support', type: 'phone', value: '+91 7069135322', isVisible: true, sortOrder: 1 }
        ],
        whatsappTemplate: 'Hello DuneTrip Concierge, I would like to inquire about...'
      },
      featureToggles: {
        showAbout: true,
        showHelp: true,
        showLegal: true,
        showPromotions: false,
        showTripPlanner: true
      },
      localization: {
        currencyFormat: 'AED {amt}',
        dateFormat: 'DD/MM/YYYY',
        timeFormat: 'HH:mm',
        locale: 'en-AE',
        timezone: 'Asia/Dubai'
      }
    }

    await SiteSettings.findOneAndUpdate({ siteKey: 'public' }, data, { upsert: true, new: true })
    console.log('✨ All Site Settings boxes have been filled successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Population failed:', error)
    process.exit(1)
  }
}

populateSettings()
