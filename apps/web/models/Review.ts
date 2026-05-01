import mongoose, { Schema, Document, Model, Types } from 'mongoose'

export interface IReview extends Document {
  userId:      Types.ObjectId
  bookingId?:  Types.ObjectId
  targetId?:   Types.ObjectId
  targetModel: 'Driver' | 'Hotel' | 'Attraction' | 'Site'
  rating:      number
  comment?:    string
  aspects: {
    cleanliness?:      number
    punctuality?:      number
    professionalism?:  number
    value?:            number
  }
  isPublished: boolean
  isVerified:  boolean
  createdAt:   Date
  updatedAt:   Date
}

const reviewSchema = new Schema<IReview>(
  {
    userId:      { type: Schema.Types.ObjectId, ref: 'User',            required: true },
    bookingId:   { type: Schema.Types.ObjectId, ref: 'TransferBooking' },
    targetId:    { type: Schema.Types.ObjectId, refPath: 'targetModel' },
    targetModel: { type: String, required: true, enum: ['Driver','Hotel','Attraction','Site'] },
    rating:      { type: Number, required: true, min: 1, max: 5 },
    comment:     { type: String, maxlength: 1000 },
    aspects: {
      cleanliness:     { type: Number, min: 1, max: 5 },
      punctuality:     { type: Number, min: 1, max: 5 },
      professionalism: { type: Number, min: 1, max: 5 },
      value:           { type: Number, min: 1, max: 5 },
    },
    isPublished: { type: Boolean, default: false },
    isVerified:  { type: Boolean, default: false },
  },
  { timestamps: true }
)

reviewSchema.index({ targetId: 1, targetModel: 1 })
reviewSchema.index({ userId: 1 })
reviewSchema.index({ bookingId: 1, userId: 1 }, { unique: true })

const Review: Model<IReview> = mongoose.models.Review ?? mongoose.model<IReview>('Review', reviewSchema)
export default Review
