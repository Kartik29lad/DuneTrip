import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IAttraction extends Document {
  name:             string
  slug:             string
  description:      string
  shortDescription: string
  category:         string
  coverImage?:      string
  images:           string[]
  location: {
    address:     string
    area:        string
    city:        string
    coordinates: [number, number]
  }
  admissionFee?:       { adult?: number; child?: number; currency: string }
  openingHours?:       Record<string, string>
  duration?:           string
  tips?:               string
  tags:                string[]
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

const attractionSchema = new Schema<IAttraction>(
  {
    name:             { type: String, required: true, trim: true },
    slug:             { type: String, required: true, unique: true, lowercase: true },
    description:      { type: String, required: true },
    shortDescription: { type: String, required: true, maxlength: 300 },
    category:         {
      type:     String,
      required: true,
      enum:     ['adventure','cultural','shopping','dining','landmark','entertainment','beach','nature'],
      default:  'landmark',
    },
    coverImage: { type: String },
    images:     [{ type: String }],
    location: {
      address:     { type: String, required: true },
      area:        { type: String, required: true },
      city:        { type: String, default: 'Dubai' },
      coordinates: { type: [Number], default: [55.2708, 25.2048] },
    },
    admissionFee: {
      adult:    { type: Number, min: 0 },
      child:    { type: Number, min: 0 },
      currency: { type: String, default: 'AED' },
    },
    openingHours:        { type: Schema.Types.Mixed },
    duration:            { type: String },
    tips:                { type: String },
    tags:                [{ type: String }],
    transferPrice:       { type: Number, min: 0 },
    distanceFromAirport: { type: Number, min: 0 },
    rating:              { type: Number, default: 0, min: 0, max: 5 },
    reviewCount:         { type: Number, default: 0, min: 0 },
    isFeatured:          { type: Boolean, default: false },
    isActive:            { type: Boolean, default: true },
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

attractionSchema.index({ category: 1 })
attractionSchema.index({ isFeatured: -1, rating: -1 })
attractionSchema.index({ name: 'text', description: 'text', 'location.area': 'text' })

const Attraction: Model<IAttraction> = mongoose.models.Attraction ?? mongoose.model<IAttraction>('Attraction', attractionSchema)
export default Attraction
