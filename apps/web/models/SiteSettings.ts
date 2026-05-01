import mongoose, { Schema, Document, Model } from 'mongoose'

interface ILinkItem {
  label: string
  href: string
  openInNewTab?: boolean
  isVisible?: boolean
  sortOrder?: number
}

interface ISocialLink extends ILinkItem {
  platform: string
}

interface IFooterGroup {
  title: string
  links: ILinkItem[]
  sortOrder?: number
  isVisible?: boolean
}

interface ISelectOption<TValue = string> {
  value: TValue
  label: string
  description?: string
  isEnabled?: boolean
  sortOrder?: number
}

interface IRideCategoryConfig {
  id: string
  label: string
  description?: string
  isEnabled?: boolean
  sortOrder?: number
}

interface IAnalyticsIds {
  gaId?: string
  metaPixelId?: string
  tiktokId?: string
}

interface IBrandingMedia {
  logoLight?: string
  logoDark?: string
  favicon?: string
  ogImageDefault?: string
  heroDefaults?: {
    transfer?: string
    hotels?: string
    attractions?: string
    generic?: string
  }
}

interface IBookingUX {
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

interface IContentPageMeta {
  isVisible?: boolean
  title?: string
  summary?: string
}

export interface ISiteSettings extends Document {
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
    socials: ISocialLink[]
  }
  navigation: {
    headerLinks: ILinkItem[]
    footerGroups: IFooterGroup[]
    legalLinks: ILinkItem[]
  }
  featureToggles?: {
    showAbout?: boolean
    showHelp?: boolean
    showLegal?: boolean
    showPromotions?: boolean
    showTripPlanner?: boolean
    dynamicPricingEnabled?: boolean
  }
  branding?: {
    logoLight?: string
    logoDark?: string
    favicon?: string
    ogImageDefault?: string
    heroDefaults?: {
      transfer?: string
      hotels?: string
      attractions?: string
      generic?: string
    }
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
    rideCategories: IRideCategoryConfig[]
    airportDirections: ISelectOption[]
    childSeatOptions: ISelectOption[]
    supportedCurrencies: ISelectOption[]
    passengerOptions: ISelectOption<number>[]
    passengerLimit: number
    luggageLimit: number
    roundTripDiscountPercent?: number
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
    interests: ISelectOption[]
    budgets: ISelectOption[]
    durations: ISelectOption[]
    travelerOptions: ISelectOption[]
  }
  contentPages?: {
    about?: IContentPageMeta
    help?: IContentPageMeta
    legal?: IContentPageMeta
    promotions?: IContentPageMeta
    tripPlanner?: IContentPageMeta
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
  createdAt: Date
  updatedAt: Date
}

const linkItemSchema = new Schema<ILinkItem>(
  {
    label:        { type: String, required: true, trim: true },
    href:         { type: String, required: true, trim: true },
    openInNewTab: { type: Boolean, default: false },
    isVisible:    { type: Boolean, default: true },
    sortOrder:    { type: Number, default: 0 },
  },
  { _id: false }
)

const socialLinkSchema = new Schema<ISocialLink>(
  {
    platform: { type: String, required: true, trim: true, lowercase: true },
    label:    { type: String, required: true, trim: true },
    href:     { type: String, required: true, trim: true },
    openInNewTab: { type: Boolean, default: true },
    isVisible:    { type: Boolean, default: true },
    sortOrder:    { type: Number, default: 0 },
  },
  { _id: false }
)

const footerGroupSchema = new Schema<IFooterGroup>(
  {
    title:     { type: String, required: true, trim: true },
    links:     { type: [linkItemSchema], default: [] },
    sortOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { _id: false }
)

const selectOptionSchema = new Schema<ISelectOption>(
  {
    value:       { type: String, required: true, trim: true },
    label:       { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    isEnabled:   { type: Boolean, default: true },
    sortOrder:   { type: Number, default: 0 },
  },
  { _id: false }
)

const numericOptionSchema = new Schema<ISelectOption<number>>(
  {
    value:       { type: Number, required: true, min: 0 },
    label:       { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    isEnabled:   { type: Boolean, default: true },
    sortOrder:   { type: Number, default: 0 },
  },
  { _id: false }
)

const rideCategorySchema = new Schema<IRideCategoryConfig>(
  {
    id:          { type: String, required: true, trim: true, lowercase: true },
    label:       { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    isEnabled:   { type: Boolean, default: true },
    sortOrder:   { type: Number, default: 0 },
  },
  { _id: false }
)

const analyticsSchema = new Schema<IAnalyticsIds>(
  {
    gaId:        { type: String, trim: true },
    metaPixelId: { type: String, trim: true },
    tiktokId:    { type: String, trim: true },
  },
  { _id: false }
)

const siteSettingsSchema = new Schema<ISiteSettings>(
  {
    siteKey: { type: String, required: true, unique: true, default: 'default', lowercase: true, trim: true },
    brand: {
      name:      { type: String, required: true, default: 'DuneTrip', trim: true },
      shortName: { type: String, default: 'DT', trim: true },
      tagline:   { type: String, default: 'Ride • Stay • Explore Dubai', trim: true },
      logoUrl:   { type: String, default: '', trim: true },
      siteUrl:   { type: String, default: 'https://dunetrip.ae', trim: true },
    },
    contact: {
      supportEmail:  { type: String, trim: true },
      supportPhone:  { type: String, trim: true },
      whatsapp:      { type: String, trim: true },
      address:       { type: String, trim: true },
      businessHours: { type: String, trim: true },
      socials:       { type: [socialLinkSchema], default: [] },
    },
    navigation: {
      headerLinks: { type: [linkItemSchema], default: [] },
      footerGroups:{ type: [footerGroupSchema], default: [] },
      legalLinks:  { type: [linkItemSchema], default: [] },
    },
    featureToggles: {
      showAbout: { type: Boolean, default: true },
      showHelp: { type: Boolean, default: true },
      showLegal: { type: Boolean, default: true },
      showPromotions: { type: Boolean, default: true },
      showTripPlanner: { type: Boolean, default: true },
      dynamicPricingEnabled: { type: Boolean, default: true },
    },
    contentPages: {
      about: { type: Object, default: {} },
      help: { type: Object, default: {} },
      legal: { type: Object, default: {} },
      promotions: { type: Object, default: {} },
      tripPlanner: { type: Object, default: {} },
    },
    seoDefaults: {
      title:          { type: String, trim: true },
      description:    { type: String, trim: true, maxlength: 320 },
      keywords:       { type: [String], default: [] },
      openGraphImage: { type: String, trim: true },
      twitterHandle:  { type: String, trim: true },
      canonicalUrl:   { type: String, trim: true },
      robotsEnabled:  { type: Boolean, default: true },
      sitemapEnabled: { type: Boolean, default: true },
      analytics:      { type: analyticsSchema, default: {} },
    },
    transferConfig: {
      minimumAdvanceHours: { type: Number, default: 2, min: 0, max: 168 },
      rideCategories:      { type: [rideCategorySchema], default: [] },
      airportDirections:   { type: [selectOptionSchema], default: [] },
      childSeatOptions:    { type: [selectOptionSchema], default: [] },
      supportedCurrencies: { type: [selectOptionSchema], default: [] },
      passengerOptions:    { type: [numericOptionSchema], default: [] },
      passengerLimit:      { type: Number, default: 14, min: 1, max: 100 },
      luggageLimit:        { type: Number, default: 10, min: 0, max: 100 },
      roundTripDiscountPercent: { type: Number, default: 10, min: 0, max: 100 },
      promoEnabled:        { type: Boolean, default: true },
      promoPlaceholder:    { type: String, trim: true, default: 'Promo or corporate code' },
      helperText:          { type: String, trim: true, default: 'Instant confirmation · 2-hour minimum advance booking · No hidden fees' },
      meetAndGreetImageUrl:{ type: String, trim: true, default: '' },
      extraLuggageImageUrl:{ type: String, trim: true, default: '' },
    },
    tripPlannerConfig: {
      introTitle:    { type: String, trim: true, default: 'AI Trip Planner' },
      introSubtitle: { type: String, trim: true, default: 'Tell us your preferences and our AI will craft a personalised Dubai itinerary.' },
      interests:     { type: [selectOptionSchema], default: [] },
      budgets:       { type: [selectOptionSchema], default: [] },
      durations:     { type: [selectOptionSchema], default: [] },
      travelerOptions: { type: [selectOptionSchema], default: [] },
    },
    authContent: {
      loginTitle:       { type: String, trim: true, default: 'Welcome Back' },
      loginSubtitle:    { type: String, trim: true, default: 'Sign in to manage your transfers and bookings' },
      registerTitle:    { type: String, trim: true, default: 'Create Account' },
      registerSubtitle: { type: String, trim: true, default: 'Join DuneTrip for seamless Dubai transfers' },
      termsUrl:         { type: String, trim: true, default: '/legal' },
      privacyUrl:       { type: String, trim: true, default: '/legal' },
    },
  },
  { timestamps: true }
)

const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ?? mongoose.model<ISiteSettings>('SiteSettings', siteSettingsSchema)

export default SiteSettings
