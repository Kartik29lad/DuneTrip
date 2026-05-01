import mongoose, { Schema, Document, Model, Types } from 'mongoose'

export interface IDriver extends Document {
  name:            string
  email:           string
  phone:           string
  licenseNumber:   string
  licenseExpiry?:  Date
  nationalityCode: string
  avatar?:         string
  vehicleId?:      Types.ObjectId
  isAvailable:     boolean
  isVerified:      boolean
  status:          'online' | 'offline' | 'busy'
  rating:          number
  totalTrips:      number
  earnings:        number
  performance?: {
    acceptanceRate: number
    onTimeRate:     number
    lastLogin?:     Date
  }
  createdAt:       Date
  updatedAt:       Date
}

const driverSchema = new Schema<IDriver>(
  {
    name:            { type: String, required: true, trim: true },
    email:           { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone:           { type: String, required: true, trim: true },
    licenseNumber:   { type: String, required: true, unique: true, trim: true },
    licenseExpiry:   { type: Date },
    nationalityCode: { type: String, default: 'AE', maxlength: 3 },
    avatar:          { type: String },
    vehicleId:       { type: Schema.Types.ObjectId, ref: 'Vehicle' },
    isAvailable:     { type: Boolean, default: true },
    isVerified:      { type: Boolean, default: false },
    status:          { type: String, enum: ['online', 'offline', 'busy'], default: 'offline' },
    rating:          { type: Number, default: 0, min: 0, max: 5 },
    totalTrips:      { type: Number, default: 0, min: 0 },
    earnings:        { type: Number, default: 0, min: 0 },
    performance: {
      acceptanceRate: { type: Number, default: 100, min: 0, max: 100 },
      onTimeRate:     { type: Number, default: 100, min: 0, max: 100 },
      lastLogin:      { type: Date },
    },
  },
  { timestamps: true }
)

driverSchema.index({ isAvailable: 1, isVerified: 1 })

const Driver: Model<IDriver> = mongoose.models.Driver ?? mongoose.model<IDriver>('Driver', driverSchema)
export default Driver
