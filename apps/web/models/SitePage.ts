import mongoose, { Schema, Document, Model } from 'mongoose'

interface IMediaRef {
  url: string
  alt?: string
  caption?: string
}

interface ILinkAction {
  label: string
  href: string
  openInNewTab?: boolean
}

interface ISectionItem {
  title?: string
  subtitle?: string
  body?: string
  description?: string
  icon?: string
  badge?: string
  code?: string
  href?: string
  metadata?: string[]
  image?: IMediaRef
  cta?: ILinkAction
  isVisible?: boolean
  sortOrder?: number
}

interface IFAQItem {
  question: string
  answer: string
  isVisible?: boolean
  sortOrder?: number
}

interface IPromotionItem {
  title: string
  detail: string
  code?: string
  href?: string
  isVisible?: boolean
  sortOrder?: number
}

interface IStatItem {
  label: string
  value: string
  note?: string
  isVisible?: boolean
  sortOrder?: number
}

interface ISectionDataSource {
  entity?: 'hotels' | 'attractions' | 'manual'
  featuredOnly?: boolean
  limit?: number
  sortBy?: string
}

interface IPageSection {
  sectionKey: string
  sectionType: 'hero' | 'feature-grid' | 'step-grid' | 'cta-banner' | 'rich-text' | 'faq' | 'promo-list' | 'stats' | 'listing-intro'
  eyebrow?: string
  title?: string
  subtitle?: string
  body?: string
  image?: IMediaRef
  ctaPrimary?: ILinkAction
  ctaSecondary?: ILinkAction
  items?: ISectionItem[]
  faqs?: IFAQItem[]
  promotions?: IPromotionItem[]
  stats?: IStatItem[]
  dataSource?: ISectionDataSource
  isVisible?: boolean
  sortOrder?: number
}

interface IPageSEO {
  title?: string
  description?: string
  keywords?: string[]
  openGraphImage?: string
}

export interface ISitePage extends Document {
  pageKey: string
  pageType: 'home' | 'static' | 'auth' | 'planner' | 'marketing'
  routePath?: string
  title: string
  slug?: string
  summary?: string
  sections: IPageSection[]
  seo: IPageSEO
  status: 'draft' | 'published'
  isActive: boolean
  version: number
  publishedAt?: Date
  updatedBy?: string
  createdAt: Date
  updatedAt: Date
}

const mediaRefSchema = new Schema<IMediaRef>(
  {
    url:     { type: String, required: true, trim: true },
    alt:     { type: String, trim: true },
    caption: { type: String, trim: true },
  },
  { _id: false }
)

const linkActionSchema = new Schema<ILinkAction>(
  {
    label:        { type: String, required: true, trim: true },
    href:         { type: String, required: true, trim: true },
    openInNewTab: { type: Boolean, default: false },
  },
  { _id: false }
)

const sectionItemSchema = new Schema<ISectionItem>(
  {
    title:       { type: String, trim: true },
    subtitle:    { type: String, trim: true },
    body:        { type: String, trim: true },
    description: { type: String, trim: true },
    icon:        { type: String, trim: true },
    badge:       { type: String, trim: true },
    code:        { type: String, trim: true },
    href:        { type: String, trim: true },
    metadata:    { type: [String], default: [] },
    image:       { type: mediaRefSchema },
    cta:         { type: linkActionSchema },
    isVisible:   { type: Boolean, default: true },
    sortOrder:   { type: Number, default: 0 },
  },
  { _id: false }
)

const faqItemSchema = new Schema<IFAQItem>(
  {
    question:  { type: String, required: true, trim: true },
    answer:    { type: String, required: true, trim: true },
    isVisible: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false }
)

const promotionItemSchema = new Schema<IPromotionItem>(
  {
    title:     { type: String, required: true, trim: true },
    detail:    { type: String, required: true, trim: true },
    code:      { type: String, trim: true },
    href:      { type: String, trim: true },
    isVisible: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false }
)

const statItemSchema = new Schema<IStatItem>(
  {
    label:     { type: String, required: true, trim: true },
    value:     { type: String, required: true, trim: true },
    note:      { type: String, trim: true },
    isVisible: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false }
)

const sectionDataSourceSchema = new Schema<ISectionDataSource>(
  {
    entity:       { type: String, enum: ['hotels', 'attractions', 'manual'], default: 'manual' },
    featuredOnly: { type: Boolean, default: false },
    limit:        { type: Number, min: 0, default: 0 },
    sortBy:       { type: String, trim: true },
  },
  { _id: false }
)

const pageSectionSchema = new Schema<IPageSection>(
  {
    sectionKey:   { type: String, required: true, trim: true, lowercase: true },
    sectionType:  { type: String, required: true, enum: ['hero', 'feature-grid', 'step-grid', 'cta-banner', 'rich-text', 'faq', 'promo-list', 'stats', 'listing-intro'] },
    eyebrow:      { type: String, trim: true },
    title:        { type: String, trim: true },
    subtitle:     { type: String, trim: true },
    body:         { type: String, trim: true },
    image:        { type: mediaRefSchema },
    ctaPrimary:   { type: linkActionSchema },
    ctaSecondary: { type: linkActionSchema },
    items:        { type: [sectionItemSchema], default: [] },
    faqs:         { type: [faqItemSchema], default: [] },
    promotions:   { type: [promotionItemSchema], default: [] },
    stats:        { type: [statItemSchema], default: [] },
    dataSource:   { type: sectionDataSourceSchema },
    isVisible:    { type: Boolean, default: true },
    sortOrder:    { type: Number, default: 0 },
  },
  { _id: false }
)

const seoSchema = new Schema<IPageSEO>(
  {
    title:          { type: String, trim: true },
    description:    { type: String, trim: true, maxlength: 320 },
    keywords:       { type: [String], default: [] },
    openGraphImage: { type: String, trim: true },
  },
  { _id: false }
)

const sitePageSchema = new Schema<ISitePage>(
  {
    pageKey:   { type: String, required: true, unique: true, trim: true, lowercase: true },
    pageType:  { type: String, required: true, enum: ['home', 'static', 'auth', 'planner', 'marketing'], default: 'static' },
    routePath: { type: String, trim: true },
    title:     { type: String, required: true, trim: true },
    slug:      { type: String, trim: true, lowercase: true, sparse: true },
    summary:   { type: String, trim: true },
    sections:  { type: [pageSectionSchema], default: [] },
    seo:       { type: seoSchema, default: () => ({ keywords: [] }) },
    status:    { type: String, enum: ['draft', 'published'], default: 'draft' },
    isActive:  { type: Boolean, default: true },
    version:   { type: Number, default: 1, min: 1 },
    publishedAt: { type: Date },
    updatedBy: { type: String, trim: true },
  },
  { timestamps: true }
)


sitePageSchema.index({ pageType: 1, status: 1, isActive: 1 })

const SitePage: Model<ISitePage> =
  mongoose.models.SitePage ?? mongoose.model<ISitePage>('SitePage', sitePageSchema)

export default SitePage
