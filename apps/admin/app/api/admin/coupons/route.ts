import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Coupon from '@web/models/Coupon'

export async function GET(req: NextRequest) {
  try {
    await dbConnect()
    
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean()
    return NextResponse.json({ success: true, data: coupons })
  } catch (error) {
    console.error('Error fetching coupons:', error)
    return NextResponse.json({ success: false, message: 'Failed to fetch coupons' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect()
    
    const body = await req.json()
    if (!body.code || !body.discountType || body.discountValue === undefined) {
      return NextResponse.json({ success: false, message: 'Missing required fields: code, discountType, or discountValue' }, { status: 400 })
    }

    const coupon = await Coupon.create({
      code: body.code.toUpperCase().trim(),
      discountType: body.discountType,
      discountValue: body.discountValue,
      expiryDate: body.expiryDate ? new Date(body.expiryDate) : undefined,
      maxUses: body.maxUses || undefined,
      description: body.description,
      isActive: body.isActive ?? true,
    })

    return NextResponse.json({ success: true, data: coupon, message: 'Coupon created successfully' }, { status: 201 })
  } catch (error) {
    console.error('Error creating coupon:', error)
    return NextResponse.json({ success: false, message: 'Failed to create coupon' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await dbConnect()
    
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) {
       return NextResponse.json({ success: false, message: 'Coupon ID is required' }, { status: 400 })
    }

    await Coupon.findByIdAndDelete(id)
    return NextResponse.json({ success: true, message: 'Coupon deleted successfully' })
  } catch (error) {
    console.error('Error deleting coupon:', error)
    return NextResponse.json({ success: false, message: 'Failed to delete coupon' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await dbConnect()
    
    const body = await req.json()
    const { id, ...updates } = body
    if (!id) {
      return NextResponse.json({ success: false, message: 'Coupon ID is required' }, { status: 400 })
    }

    if (updates.code) updates.code = updates.code.toUpperCase().trim()
    if (updates.expiryDate) updates.expiryDate = new Date(updates.expiryDate)

    const coupon = await Coupon.findByIdAndUpdate(id, updates, { new: true })
    return NextResponse.json({ success: true, data: coupon, message: 'Coupon updated successfully' })
  } catch (error) {
    console.error('Error updating coupon:', error)
    return NextResponse.json({ success: false, message: 'Failed to update coupon' }, { status: 500 })
  }
}
