import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import { Coupon } from '@/models'

export async function POST(req: NextRequest) {
  try {
    await dbConnect()
    const { code } = await req.json()

    if (!code) {
      return NextResponse.json({ success: false, error: 'Promo code is required' }, { status: 400 })
    }

    const coupon = await Coupon.findOne({ 
      code: code.toUpperCase(), 
      isActive: true,
      $or: [
        { expiryDate: { $gt: new Date() } },
        { expiryDate: { $exists: false } },
        { expiryDate: null }
      ]
    }).lean()

    if (!coupon) {
      return NextResponse.json({ success: false, error: 'Invalid or expired promo code' }, { status: 404 })
    }

    if (coupon.maxUses !== undefined && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({ success: false, error: 'This promo code has reached its usage limit' }, { status: 410 })
    }

    return NextResponse.json({ 
      success: true, 
      data: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        description: coupon.description
      }
    })
  } catch (error) {
    console.error('[API/Coupons/Validate] Error:', error)
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 })
  }
}
