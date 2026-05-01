import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IMediaRef {
  url: string
  alt?: string
  caption?: string
}

export interface IMediaAsset extends Document {
  filename: string
  originalName: string
  url: string
  thumbnailUrl?: string
  width: number
  height: number
  size: number
  mimeType: string
  alt: string
  caption?: string
  tags: string[]
  isFeatured: boolean
  usageCount: number
  uploadedBy: string
  cloudinaryPublicId: string
}

const mediaAssetSchema = new Schema<IMediaAsset>({
  filename: { type: String, required: true },
  originalName: { type: String, required: true, trim: true },
  url: { type: String, required: true, trim: true },
  thumbnailUrl: { type: String, trim: true },
  width: { type: Number, required: true, min: 0 },
  height: { type: Number, required: true, min: 0 },
  size: { type: Number, required: true, min: 0 },
  mimeType: { type: String, required: true, enum: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'], trim: true },
  alt: { type: String, required: true, trim: true },
  caption: { type: String, trim: true },
  tags: [{ type: String, trim: true }],
  isFeatured: { type: Boolean, default: false },
  usageCount: { type: Number, default: 0, min: 0 },
  uploadedBy: { type: String, required: true, trim: true },
  cloudinaryPublicId: { type: String, required: true, unique: true, trim: true },
}, { timestamps: true })

mediaAssetSchema.index({ tags: 1 })
mediaAssetSchema.index({ isFeatured: 1, createdAt: -1 })

const MediaAsset: Model<IMediaAsset> = mongoose.models.MediaAsset ?? mongoose.model<IMediaAsset>('MediaAsset', mediaAssetSchema)

export default MediaAsset

