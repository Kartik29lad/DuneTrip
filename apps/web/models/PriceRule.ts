import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IPriceRule extends Document {
  name: string
  isEnabled: boolean
  type: 'day_of_week' | 'date_range' | 'month'
  multiplier: number
  flatFee: number
  days?: number[]        // 0-6 (Sun-Sat)
  months?: number[]      // 0-11 (Jan-Dec)
  startDate?: Date
  endDate?: Date
  priority: number
  rideTypeIds?: string[] // Optional: restrict to specific vehicles
  description?: string   // Customer-facing note (e.g. "Festival Peak")
  createdAt: Date
  updatedAt: Date
}

const priceRuleSchema = new Schema<IPriceRule>(
  {
    name:        { type: String, required: true, trim: true },
    isEnabled:   { type: Boolean, default: true },
    type:        { type: String, enum: ['day_of_week', 'date_range', 'month'], required: true },
    multiplier:  { type: Number, default: 1.0 },
    flatFee:     { type: Number, default: 0 },
    days:        [{ type: Number, min: 0, max: 6 }],
    months:      [{ type: Number, min: 0, max: 11 }],
    startDate:   { type: Date },
    endDate:     { type: Date },
    priority:    { type: Number, default: 0 },
    rideTypeIds: [{ type: String }],
    description: { type: String, trim: true },
  },
  { timestamps: true }
)

priceRuleSchema.index({ isEnabled: 1, type: 1 })

const PriceRule: Model<IPriceRule> =
  mongoose.models.PriceRule ?? mongoose.model<IPriceRule>('PriceRule', priceRuleSchema)

export default PriceRule
