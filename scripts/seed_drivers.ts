import mongoose from 'mongoose'
import * as path from 'path'
import { fileURLToPath } from 'url'
import nextEnv from '@next/env'

const { loadEnvConfig } = nextEnv
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

loadEnvConfig(path.resolve(__dirname, '..'))

const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/dunetrip'

async function seed() {
  const { default: Driver } = await import('../apps/web/models/Driver.ts')
  const { default: Vehicle } = await import('../apps/web/models/Vehicle.ts')

  await mongoose.connect(MONGODB_URI)
  console.log('✅ Connected to MongoDB')

  const vehicles = await Vehicle.find().limit(5)
  
  const driversToSeed = [
    {
      name: 'Ahmed Mansour',
      email: 'ahmed.m@dunetrip.ae',
      phone: '+971 50 123 4567',
      licenseNumber: 'DXB-DRV-0001',
      licenseExpiry: new Date('2026-12-31'),
      nationalityCode: 'AE',
      isAvailable: true,
      isVerified: true,
      rating: 4.9,
      totalTrips: 124,
      earnings: 15400,
      vehicleId: vehicles[0]?._id
    },
    {
      name: 'Sanjay Kumar',
      email: 'sanjay.k@dunetrip.ae',
      phone: '+971 55 987 6543',
      licenseNumber: 'DXB-DRV-0002',
      licenseExpiry: new Date('2025-08-15'),
      nationalityCode: 'IN',
      isAvailable: true,
      isVerified: true,
      rating: 4.7,
      totalTrips: 89,
      earnings: 8200,
      vehicleId: vehicles[1]?._id
    },
    {
      name: 'Robert Wilson',
      email: 'robert.w@dunetrip.ae',
      phone: '+971 52 444 8888',
      licenseNumber: 'DXB-DRV-0003',
      licenseExpiry: new Date('2027-03-20'),
      nationalityCode: 'GB',
      isAvailable: false,
      isVerified: true,
      rating: 4.8,
      totalTrips: 215,
      earnings: 32000,
      vehicleId: vehicles[2]?._id
    },
    {
      name: 'Yousef Ali',
      email: 'yousef.a@dunetrip.ae',
      phone: '+971 58 555 1111',
      licenseNumber: 'DXB-DRV-0004',
      licenseExpiry: new Date('2026-06-10'),
      nationalityCode: 'AE',
      isAvailable: true,
      isVerified: true,
      rating: 4.95,
      totalTrips: 45,
      earnings: 12000,
      vehicleId: vehicles[3]?._id
    },
    {
      name: 'Dmitry Ivanov',
      email: 'dmitry.i@dunetrip.ae',
      phone: '+971 56 333 9999',
      licenseNumber: 'DXB-DRV-0005',
      licenseExpiry: new Date('2025-11-05'),
      nationalityCode: 'RU',
      isAvailable: true,
      isVerified: false,
      rating: 4.5,
      totalTrips: 12,
      earnings: 1500,
      vehicleId: vehicles[4]?._id
    }
  ]

  for (const data of driversToSeed) {
    await Driver.findOneAndUpdate(
      { email: data.email },
      data,
      { upsert: true, new: true }
    )
    console.log(`✅ Seeded driver: ${data.name}`)
  }

  await mongoose.disconnect()
  console.log('🎉 Driver seeding complete!')
}

seed().catch(err => {
  console.error('❌ Error seeding drivers:', err)
  process.exit(1)
})
