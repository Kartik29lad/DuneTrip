import mongoose, { Schema, Document, Model } from 'mongoose'

export type HotelContactType = 'phone' | 'email' | 'link' | 'whatsapp'

export interface IHotel extends Document {
  name:             string
  slug:             string
  description:      string
  shortDescription: string
  stars:            number
  category:         'budget' | 'midrange' | 'luxury' | 'ultra-luxury'
  coverImage?:      string
  images:           string[]
  gallery?:         { url: string; alt?: string; isVisible?: boolean; sortOrder?: number }[]
  location: {
    address:     string
    area:        string
    city:        string
    country:     string
    coordinates: [number, number]
  }
  amenities:           string[]
  tags:                string[]
  phone?:              string
  website?:            string
  email?:              string
  contacts?:           { label: string; type: HotelContactType; value: string; isVisible?: boolean; sortOrder?: number }[]
  highlights?:         { text: string; icon?: string; isVisible?: boolean; sortOrder?: number }[]
  policies?:           { title: string; content: string; isVisible?: boolean; sortOrder?: number }[]
  faq?:                { question: string; answer: string; isVisible?: boolean; sortOrder?: number }[]
  seo?:                { title?: string; description?: string; ogImage?: string }
  relatedHotels?:      string[]
  nearbyAttractions?:  string[]
  checkInTime?:        string
  checkOutTime?:       string
  transferPrice?:      number
  distanceFromAirport?: number
  rating:              number
  reviewCount:         number
  isFeatured:          boolean
  isActive:            boolean
  sections?:           { title: string; content: string; image?: string }[]
  createdAt:           Date
  updatedAt:           Date
}

const hotelSchema = new Schema<IHotel>(
  {
    name:             { type: String, required: true, trim: true },
    slug:             { type: String, required: true, unique: true, lowercase: true },
    description:      { type: String, required: true },
    shortDescription: { type: String, required: true, maxlength: 300 },
    stars:            { type: Number, required: true, min: 1, max: 7 },
    category:         { type: String, required: true, enum: ['budget','midrange','luxury','ultra-luxury'], default: 'luxury' },
    coverImage:       { type: String },
    images:           [{ type: String }],
    gallery: [
      {
        url:       { type: String, required: true },
        alt:       { type: String },
        isVisible: { type: Boolean, default: true },
        sortOrder: { type: Number, default: 0 },
      }
    ],
    location: {
      address:     { type: String, required: true },
      area:        { type: String, required: true },
      city:        { type: String, required: true, default: 'Dubai' },
      country:     { type: String, default: 'UAE' },
      coordinates: { type: [Number], default: [55.2708, 25.2048] },
    },
    amenities:            [{ type: String }],
    tags:                 [{ type: String }],
    phone:                { type: String },
    website:              { type: String },
    email:                { type: String },
    contacts: [
      {
        label:     { type: String, required: true },
        type:      { type: String, required: true, enum: ['phone','email','link','whatsapp'] },
        value:     { type: String, required: true },
        isVisible: { type: Boolean, default: true },
        sortOrder: { type: Number, default: 0 },
      }
    ],
    highlights: [
      {
        text:      { type: String, required: true },
        icon:      { type: String },
        isVisible: { type: Boolean, default: true },
        sortOrder: { type: Number, default: 0 },
      }
    ],
    policies: [
      {
        title:     { type: String, required: true },
        content:   { type: String, required: true },
        isVisible: { type: Boolean, default: true },
        sortOrder: { type: Number, default: 0 },
      }
    ],
    faq: [
      {
        question:  { type: String, required: true },
        answer:    { type: String, required: true },
        isVisible: { type: Boolean, default: true },
        sortOrder: { type: Number, default: 0 },
      }
    ],
    seo: {
      title:       { type: String },
      description: { type: String },
      ogImage:     { type: String },
    },
    relatedHotels:     [{ type: String }],
    nearbyAttractions: [{ type: String }],
    checkInTime:          { type: String, default: '15:00' },
    checkOutTime:         { type: String, default: '12:00' },
    transferPrice:        { type: Number, min: 0 },
    distanceFromAirport:  { type: Number, min: 0 },
    rating:               { type: Number, default: 0, min: 0, max: 5 },
    reviewCount:          { type: Number, default: 0, min: 0 },
    isFeatured:           { type: Boolean, default: false },
    isActive:             { type: Boolean, default: true },
    sections: [
      {
        title:   { type: String },
        content: { type: String },
        image:   { type: String },
      }
    ],
  },
  { timestamps: true }
)

hotelSchema.index({ category: 1, stars: 1 })
hotelSchema.index({ isFeatured: -1, rating: -1 })
hotelSchema.index({ name: 'text', description: 'text', 'location.area': 'text' })

const Hotel: Model<IHotel> = mongoose.models.Hotel ?? mongoose.model<IHotel>('Hotel', hotelSchema)
export default Hotel
