import '../lib/loadEnv'
import mongoose from 'mongoose'
import SiteSettings from '../models/SiteSettings'

async function verify() {
  await mongoose.connect(process.env.MONGODB_URI!)
  const settings = await SiteSettings.findOne({ siteKey: 'public' })
  console.log('Brand Name:', settings?.brand.name)
  console.log('Tagline:', settings?.brand.tagline)
  process.exit(0)
}
verify()
