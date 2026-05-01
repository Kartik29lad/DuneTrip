import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IAirportTerminal {
  name: string
  description?: string
  airlines?: string
  facilities?: string
  pickupZone?: string
  sortOrder?: number
}

export interface IAirportFacility {
  label: string
  available: boolean
  note?: string
}

export interface IAirportSection {
  title: string
  content: string
  image?: string
}

export interface IAirportTransport {
  type: string       // e.g. 'Metro', 'Bus', 'Taxi'
  details: string    // e.g. 'Red Line — 30 min to Downtown'
  operatingHours?: string
}

export interface IAirportDuneTripService {
  label: string
  detail: string
}

export interface IAirport extends Document {
  name:         string
  slug:         string
  code:         string
  icaoCode?:    string
  city:         string
  country:      string
  description:  string
  shortDescription?: string
  coverImage?:  string
  images:       string[]
  location: {
    address:     string
    area:        string
    city:        string
    coordinates: [number, number]
  }
  // Technical specs (key-value pairs like IATA, Operator, Runways, etc.)
  technicalSpecs: { key: string; value: string }[]
  terminals:    IAirportTerminal[]
  // Facilities checklist
  facilities:   IAirportFacility[]
  // Transport connections (Metro, Bus, etc.)
  transport:    IAirportTransport[]
  // DuneTrip-specific service info
  dunetripServices: IAirportDuneTripService[]
  amenities:    string[]
  sections?:    IAirportSection[]
  importantNotes?: string
  transferHighlights?: { destination: string; duration: string; price: string }[]
  seo?: {
    title?: string
    description?: string
    ogImage?: string
  }
  isActive:     boolean
  createdAt:    Date
  updatedAt:    Date
}

const airportSchema = new Schema<IAirport>(
  {
    name:             { type: String, required: true, trim: true },
    slug:             { type: String, required: true, unique: true, lowercase: true },
    code:             { type: String, required: true, uppercase: true, trim: true, maxlength: 4 },
    icaoCode:         { type: String, trim: true },
    city:             { type: String, required: true },
    country:          { type: String, required: true, default: 'UAE' },
    description:      { type: String, default: '' },
    shortDescription: { type: String, default: '' },
    coverImage:       { type: String },
    images:           [{ type: String }],
    location: {
      address:     { type: String, default: '' },
      area:        { type: String, default: '' },
      city:        { type: String, default: '' },
      coordinates: { type: [Number], default: [0, 0] },
    },
    technicalSpecs: [{
      key:   { type: String },
      value: { type: String },
    }],
    terminals: [{
      name:         { type: String },
      description:  { type: String },
      airlines:     { type: String },
      facilities:   { type: String },
      pickupZone:   { type: String },
      sortOrder:    { type: Number, default: 0 },
    }],
    facilities: [{
      label:     { type: String },
      available: { type: Boolean, default: true },
      note:      { type: String },
    }],
    transport: [{
      type:           { type: String },
      details:        { type: String },
      operatingHours: { type: String },
    }],
    dunetripServices: [{
      label:  { type: String },
      detail: { type: String },
    }],
    amenities: [{ type: String }],
    sections: [{
      title:   { type: String },
      content: { type: String },
      image:   { type: String }
    }],
    importantNotes: { type: String, default: '' },
    transferHighlights: [{
      destination: { type: String },
      duration:    { type: String },
      price:       { type: String },
    }],
    seo: {
      title:       { type: String },
      description: { type: String },
      ogImage:     { type: String },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
)

const Airport: Model<IAirport> = mongoose.models.Airport ?? mongoose.model<IAirport>('Airport', airportSchema)
export default Airport
