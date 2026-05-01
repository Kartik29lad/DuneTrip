import { NextRequest } from 'next/server'
import { getAdminSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import Driver from '@/models/Driver'
import User from '@/models/User'
import {
  successResponse, paginatedResponse, handleApiError,
} from '@/middleware/errorHandler'

export async function GET(req: NextRequest) {
  try {
    await getAdminSession(req)

    const { searchParams } = new URL(req.url)
    const page   = Math.max(1, parseInt(searchParams.get('page')  ?? '1'))
    const limit  = Math.min(100, parseInt(searchParams.get('limit') ?? '12'))
    const search = searchParams.get('search')
    const skip   = (page - 1) * limit

    await dbConnect()
    
    // 1. Build query for Driver collection
    const driverQuery: Record<string, unknown> = {}
    if (search) {
      driverQuery.$or = [
        { name:  new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') },
      ]
    }

    // 2. Fetch fleet drivers
    const [fleetDrivers, totalFleet] = await Promise.all([
      Driver.find(driverQuery)
        .populate('vehicleId', 'make model year plateNumber')
        .sort({ createdAt: -1 })
        .lean(),
      Driver.countDocuments(driverQuery),
    ])

    // 3. Build query for User collection (role: 'driver')
    const userQuery: Record<string, unknown> = { role: 'driver' }
    if (search) {
      userQuery.$or = [
        { name:  new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
      ]
    }

    // 4. Fetch users with driver role who might missing a fleet profile
    const usersWithDriverRole = await User.find(userQuery).lean()

    // 5. Merge and deduplicate by email (guard against missing/invalid emails)
    const normalizeEmail = (value: unknown) =>
      typeof value === 'string' ? value.trim().toLowerCase() : ''

    const fleetEmails = new Set(
      fleetDrivers
        .map((d: any) => normalizeEmail(d?.email))
        .filter(Boolean)
    )
    const missingProfiles = usersWithDriverRole
      .filter((u: any) => {
        const email = normalizeEmail(u?.email)
        if (!email) {
          // If a driver user has no email, include it so it is still visible in admin.
          return true
        }
        return !fleetEmails.has(email)
      })
      .map((u: any) => ({
        _id: u._id, // Keep user ID
        name: typeof u?.name === 'string' && u.name.trim() ? u.name.trim() : 'Unnamed Driver',
        email: typeof u?.email === 'string' ? u.email : '',
        phone: typeof u?.phone === 'string' ? u.phone : '',
        isVerified: u.kycStatus === 'verified',
        isAvailable: false,
        status: 'offline',
        rating: 0,
        totalTrips: 0,
        createdAt: u.createdAt,
        isProfileMissing: true, // Flag for frontend
      }))

    const combined = [...fleetDrivers, ...missingProfiles].map((driver: any) => ({
      ...driver,
      name: typeof driver?.name === 'string' && driver.name.trim() ? driver.name.trim() : 'Unnamed Driver',
      email: typeof driver?.email === 'string' ? driver.email : '',
      phone: typeof driver?.phone === 'string' ? driver.phone : '',
    }))
    
    // 6. Manual pagination on combined results
    const total = combined.length
    const paginatedData = combined.slice(skip, skip + limit)

    console.log(`[API] Unified Drivers: ${fleetDrivers.length} fleet + ${missingProfiles.length} unprofiled = ${total} total`)

    return paginatedResponse(paginatedData, total, page, limit)
  } catch (e) {
    return handleApiError(e)
  }
}

export async function POST(req: NextRequest) {
  try {
    await getAdminSession(req)

    const body = await req.json()
    await dbConnect()
    const driver = await Driver.create(body)
    return successResponse(driver, 'Driver created', 201)
  } catch (e) {
    return handleApiError(e)
  }
}
