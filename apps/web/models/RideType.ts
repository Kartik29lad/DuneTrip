import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IRideType extends Document {
  name:              string
  slug:              string
  description:       string
  icon?:             string
  coverImage?:       string
  images:            string[]
  passengerCapacity: number
  luggageCapacity:   number
  features:          string[]
  sections?:         { title: string; content: string; image?: string }[]
  pricingRule: {
    basePrice:        number
    pricePerKm:       number
    minimumPrice:     number
    airportSurcharge: number
    nightSurcharge:   number
    waitFeePer15?:    number
    meetAndGreetFee?: number
    extraLuggageFeePerBag?: number
    currency:         string
  }
  originalPricingRule?: IRideType['pricingRule']
  isPopular:  boolean
  isActive:   boolean
  sortOrder:  number
  createdAt:  Date
  updatedAt:  Date
}

const rideTypeSchema = new Schema<IRideType>(
  {
    name:              { type: String, required: true, trim: true },
    slug:              { type: String, required: true, unique: true, lowercase: true },
    description:       { type: String, required: true },
    icon:              { type: String },
    coverImage:        { type: String },
    images:            [{ type: String }],
    passengerCapacity: { type: Number, required: true, min: 1, default: 4 },
    luggageCapacity:   { type: Number, required: true, min: 0, default: 3 },
    features:          [{ type: String }],
    sections:          [{
      title:   { type: String },
      content: { type: String },
      image:   { type: String }
    }],
    pricingRule: {
      basePrice:        { type: Number, required: true, min: 0, default: 50 },
      pricePerKm:       { type: Number, required: true, min: 0, default: 3 },
      minimumPrice:     { type: Number, required: true, min: 0, default: 80 },
      airportSurcharge: { type: Number, default: 20, min: 0 },
      nightSurcharge:   { type: Number, default: 15, min: 0 },
      waitFeePer15:     { type: Number, default: 25, min: 0 },
      meetAndGreetFee:  { type: Number, default: 40, min: 0 },
      extraLuggageFeePerBag: { type: Number, default: 10, min: 0 },
      currency:         { type: String, default: 'AED' },
    },
    originalPricingRule: {
      basePrice:        { type: Number, min: 0 },
      pricePerKm:       { type: Number, min: 0 },
      minimumPrice:     { type: Number, min: 0 },
      airportSurcharge: { type: Number, min: 0 },
      nightSurcharge:   { type: Number, min: 0 },
      waitFeePer15:     { type: Number, min: 0 },
      meetAndGreetFee:  { type: Number, min: 0 },
      extraLuggageFeePerBag: { type: Number, min: 0 },
      currency:         { type: String },
    },
    isPopular: { type: Boolean, default: false },
    isActive:  { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
)

rideTypeSchema.index({ isActive: 1, sortOrder: 1 })

const RideType: Model<IRideType> = mongoose.models.RideType ?? mongoose.model<IRideType>('RideType', rideTypeSchema)
export default RideType
