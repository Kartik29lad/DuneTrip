import mongoose from 'mongoose'
import Driver from '../models/Driver'
import User from '../models/User'
import * as path from 'path'
import nextEnv from '@next/env'

const { loadEnvConfig } = nextEnv
loadEnvConfig(path.resolve(process.cwd()))

const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/dunetrip'

async function check() {
  await mongoose.connect(MONGODB_URI)
  
  const driverCount = await Driver.countDocuments()
  const userDriverCount = await User.countDocuments({ role: 'driver' })
  
  console.log(`--- DB STATUS ---`)
  console.log(`Documents in 'Driver' collection: ${driverCount}`)
  console.log(`Documents in 'User' collection with role 'driver': ${userDriverCount}`)
  
  if (userDriverCount > 0) {
    const userDrivers = await User.find({ role: 'driver' }).select('name email phone')
    console.log('\nUsers with role "driver":', JSON.stringify(userDrivers, null, 2))
    
    for (const ud of userDrivers) {
      const exists = await Driver.findOne({ email: ud.email })
      if (!exists) {
        console.log(`[!] User ${ud.name} (${ud.email}) HAS the driver role but NO fleet profile.`)
      } else {
        console.log(`[✓] User ${ud.name} (${ud.email}) has both User and Driver profiles.`)
      }
    }
  }

  await mongoose.disconnect()
}

check().catch(console.error)
