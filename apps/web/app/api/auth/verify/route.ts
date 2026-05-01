import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import User from '@/models/User'

const FALLBACK_ADMIN_EMAIL    = process.env.DEFAULT_ADMIN_EMAIL    ?? 'Dunetrip84@gmail.com'
const FALLBACK_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD ?? 'Admin@DuneTrip2025'

/**
 * Internal endpoint used by the admin panel's NextAuth CredentialsProvider
 * to verify credentials without duplicating DB logic.
 * Not exposed publicly — only called server-side from admin NextAuth.
 */
export async function POST(req: NextRequest) {
  try {
    const { email, password, adminOnly } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ success: false, message: 'Missing credentials' }, { status: 400 })
    }

    try {
      await dbConnect()
    } catch (err) {
      console.error('Auth verify DB connect error:', err)
      // Allow offline fallback if credentials match default admin
      if (email.toLowerCase() === FALLBACK_ADMIN_EMAIL.toLowerCase() && password === FALLBACK_ADMIN_PASSWORD) {
        return NextResponse.json({
          success: true,
          data: {
            _id:   'fallback-admin',
            email: FALLBACK_ADMIN_EMAIL.toLowerCase(),
            name:  'Admin',
            role:  'admin',
            phone: undefined,
          },
        })
      }
      return NextResponse.json({ success: false, message: 'Database unavailable' }, { status: 503 })
    }

    let user = await User.findOne({ email: email.toLowerCase(), isActive: true }).select('+password')

    if (!user && email.toLowerCase() === FALLBACK_ADMIN_EMAIL.toLowerCase()) {
      user = await User.create({
        name:     'Admin',
        email:    FALLBACK_ADMIN_EMAIL.toLowerCase(),
        password: FALLBACK_ADMIN_PASSWORD,
        role:     'admin',
        isActive: true,
      })
    }

    if (!user) {
      return NextResponse.json({ success: false, message: 'Invalid credentials' }, { status: 401 })
    }

    const valid = await user.comparePassword(password)
    if (!valid) {
      return NextResponse.json({ success: false, message: 'Invalid credentials' }, { status: 401 })
    }

    // Strict Role Enforcement
    if (adminOnly && user.role !== 'admin') {
      return NextResponse.json({ 
        success: false, 
        message: 'Strictly Authorized: Admin access only.' 
      }, { status: 403 })
    }

    return NextResponse.json({
      success: true,
      data: {
        _id:   user._id.toString(),
        email: user.email,
        name:  user.name,
        role:  user.role,
        phone: user.phone,
      },
    })
  } catch (err) {
    console.error('Auth verify error:', err)
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 })
  }
}
