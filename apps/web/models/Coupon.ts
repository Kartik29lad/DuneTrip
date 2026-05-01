import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ICoupon extends Document {
  code: string
  discountType: 'percentage' | 'flat'
  discountValue: number
  expiryDate?: Date
  maxUses?: number
  usedCount: number
  isActive: boolean
  description?: string
  createdAt: Date
  updatedAt: Date
}

const couponSchema = new Schema<ICoupon>(
  {
    code: { 
      type: String, 
      required: true, 
      unique: true, 
      uppercase: true, 
      trim: true 
    },
    discountType: { 
      type: String, 
      enum: ['percentage', 'flat'], 
      required: true 
    },
    discountValue: { 
      type: Number, 
      required: true, 
      min: 0 
    },
    expiryDate: { type: Date },
    maxUses: { type: Number },
    usedCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    description: { type: String, trim: true },
  },
  { timestamps: true }
)

couponSchema.index({ code: 1 })
couponSchema.index({ isActive: 1, expiryDate: 1 })

const Coupon: Model<ICoupon> = 
  mongoose.models.Coupon ?? mongoose.model<ICoupon>('Coupon', couponSchema)

export default Coupon
