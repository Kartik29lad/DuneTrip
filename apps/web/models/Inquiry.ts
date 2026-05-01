import mongoose, { Schema, Document, Model, Types } from 'mongoose'

export interface IInquiry extends Document {
  name: string
  email: string
  phone?: string
  subject: string
  message: string
  userId?: Types.ObjectId
  metadata?: Record<string, any>
  status: 'new' | 'read' | 'replied' | 'archived'
  source: 'contact' | 'concierge' | 'itinerary' | 'other'
  lastRepliedAt?: Date
  createdAt: Date
  updatedAt: Date
}

const inquirySchema = new Schema<IInquiry>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    metadata: { type: Schema.Types.Mixed, default: {} },
    status: { 
      type: String, 
      required: true, 
      enum: ['new', 'read', 'replied', 'archived'], 
      default: 'new' 
    },
    source: { 
      type: String, 
      required: true, 
      enum: ['contact', 'concierge', 'itinerary', 'other'], 
      default: 'contact' 
    },
    lastRepliedAt: { type: Date },
  },
  { timestamps: true }
)

inquirySchema.index({ email: 1, status: 1 })
inquirySchema.index({ createdAt: -1 })

const Inquiry: Model<IInquiry> = mongoose.models.Inquiry ?? mongoose.model<IInquiry>('Inquiry', inquirySchema)
export default Inquiry
