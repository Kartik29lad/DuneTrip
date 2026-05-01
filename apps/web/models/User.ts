import mongoose, { Schema, Document, Model } from 'mongoose'
import bcrypt from 'bcryptjs'

export interface IUser extends Document {
  name:          string
  email:         string
  password:      string
  phone?:        string
  avatar?:       string
  role:          'user' | 'admin' | 'customer' | 'driver'
  isActive:      boolean
  emailVerified?: boolean
  phoneVerified?: boolean
  kycStatus?:    'pending' | 'verified' | 'rejected'
  fraudFlag?:    boolean
  lastLoginAt?:  Date
  tags?:         string[]
  adminNotes?:   { text: string; author?: string; createdAt: Date }[]
  createdAt:     Date
  updatedAt:     Date
  comparePassword(candidate: string): Promise<boolean>
}

const userSchema = new Schema<IUser>(
  {
    name:         { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:     { type: String, required: true, select: false, minlength: 6 },
    phone:        { type: String, trim: true },
    avatar:       { type: String },
    role:         { type: String, enum: ['user', 'admin', 'customer', 'driver'], default: 'user' },
    isActive:     { type: Boolean, default: true },
    emailVerified:{ type: Boolean, default: false },
    phoneVerified:{ type: Boolean, default: false },
    kycStatus:    { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
    fraudFlag:    { type: Boolean, default: false },
    lastLoginAt:  { type: Date },
    tags:         [{ type: String, trim: true }],
    adminNotes:   [{
      text:      { type: String, required: true, trim: true },
      author:    { type: String, default: 'admin' },
      createdAt: { type: Date, default: Date.now },
    }],
  },
  { timestamps: true }
)

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  const salt = await bcrypt.genSalt(12)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

userSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password)
}

userSchema.index({ role: 1 })

const User: Model<IUser> = mongoose.models.User ?? mongoose.model<IUser>('User', userSchema)
export default User
