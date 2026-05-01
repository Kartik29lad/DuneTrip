import './apps/web/lib/loadEnv'
import mongoose from 'mongoose'
import RideType from './models/RideType'
import PriceRule from './models/PriceRule'
import SiteSettings from './models/SiteSettings'
import { calculatePriceEstimate } from './services/priceService'

async function runTest() {
  try {
    await mongoose.connect(process.env.MONGODB_URI!)
    console.log('✅ Connected to MongoDB')

    // 1. Setup Data
    const rideType = await RideType.findOne({ isActive: true })
    if (!rideType) throw new Error('No active ride type found')

    await SiteSettings.findOneAndUpdate(
      { siteKey: 'default' }, 
      { 'featureToggles.dynamicPricingEnabled': true }, 
      { upsert: true }
    )

    // 2. Create a "Weekend Peak" Rule (1.2x)
    const weekendRule = await PriceRule.findOneAndUpdate(
      { name: 'Weekend Peak' },
      {
        isEnabled: true,
        type: 'day_of_week',
        days: [6, 0], // Saturday, Sunday
        multiplier: 2.0,
        priority: 10,
        description: 'Weekend Surcharge'
      },
      { upsert: true, new: true }
    )

    // 3. Create a "Festival" Rule (Flat +50)
    const festivalDate = '2026-12-25' // Christmas
    const festivalRule = await PriceRule.findOneAndUpdate(
      { name: 'Christmas Festival' },
      {
        isEnabled: true,
        type: 'date_range',
        startDate: new Date(`${festivalDate}T00:00:00Z`),
        endDate: new Date(`${festivalDate}T23:59:59Z`),
        flatFee: 50,
        priority: 20,
        description: 'Christmas Special'
      },
      { upsert: true, new: true }
    )

    console.log('Rules created.')

    // 4. Test Case A: A normal Tuesday
    const respA = await calculatePriceEstimate({
      rideTypeId: rideType._id.toString(),
      pickupLocation: { type: 'custom' },
      destination: { type: 'custom' },
      pickupTime: '2026-04-14T10:00', // Tuesday
      passengerCount: 1,
    })
    console.log('\n--- Test A: Normal Tuesday ---')
    console.log('Total Price:', respA.breakdown.totalPrice)
    console.log('Note:', respA.pricingNote)

    // 5. Test Case B: A Saturday
    const respB = await calculatePriceEstimate({
      rideTypeId: rideType._id.toString(),
      pickupLocation: { type: 'custom' },
      destination: { type: 'custom' },
      pickupTime: '2026-04-18T10:00', // Saturday
      passengerCount: 1,
    })
    console.log('\n--- Test B: Saturday (Should be +20%) ---')
    console.log('Total Price:', respB.breakdown.totalPrice)
    console.log('Note:', respB.pricingNote)

    // 6. Test Case C: Christmas Day (Should be +50 flat)
    const respC = await calculatePriceEstimate({
      rideTypeId: rideType._id.toString(),
      pickupLocation: { type: 'custom' },
      destination: { type: 'custom' },
      pickupTime: `${festivalDate}T10:00`,
      passengerCount: 1,
    })
    console.log('\n--- Test C: Christmas (Should be +50 Flat) ---')
    console.log('Total Price:', respC.breakdown.totalPrice)
    console.log('Note:', respC.pricingNote)

    // Cleanup (optional, but good for idempotency)
    // await weekendRule.deleteOne()
    // await festivalRule.deleteOne()

    console.log('\n✅ Verification complete!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Test failed:', error)
    process.exit(1)
  }
}

runTest()
