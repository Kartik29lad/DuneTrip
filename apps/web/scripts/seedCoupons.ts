import mongoose from 'mongoose'
import '@/lib/loadEnv'

async function seed() {
  if (!process.env.MONGODB_URI) {
    console.error('No MONGODB_URI found!')
    process.exit(1)
  }
  
  await mongoose.connect(process.env.MONGODB_URI)
  console.log('Connected to DB')
  
  const couponSchema = new mongoose.Schema({
    code: String,
    discountType: String,
    discountValue: Number,
    expiryDate: Date,
    maxUses: Number,
    usedCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    description: String,
  }, { timestamps: true })
  
  const Coupon = mongoose.models.Coupon || mongoose.model('Coupon', couponSchema)
  
  await Coupon.deleteMany({})
  
  await Coupon.create([
    { code: 'WELCOME10', discountType: 'percentage', discountValue: 10, maxUses: 100, description: 'Welcome 10% off' },
    { code: 'VIPFLAT50', discountType: 'flat', discountValue: 50, maxUses: 50, description: 'Flat 50 AED off for VIPs' },
    { code: 'SUMMER20', discountType: 'percentage', discountValue: 20, expiryDate: new Date('2026-08-31'), description: 'Summer mega sale' }
  ])
  
  console.log('Coupons seeded successfully!')
  process.exit(0)
}

seed().catch(console.error)
