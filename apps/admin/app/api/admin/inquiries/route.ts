import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '../../../../../../middleware/dbConnect'
import { Inquiry } from '../../../../../../apps/web/models'

export async function GET(req: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const status = searchParams.get('status')
    const skip = (page - 1) * limit

    const query: any = {}
    if (status && status !== 'all') {
      query.status = status
    }

    const [data, total] = await Promise.all([
      Inquiry.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Inquiry.countDocuments(query),
    ])

    return NextResponse.json({
      success: true,
      data,
      pagination: { total, page, limit }
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'API Error' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, status } = await req.json()
    await dbConnect()
    const inquiry = await Inquiry.findByIdAndUpdate(id, { status }, { new: true })
    if (!inquiry) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })
    return NextResponse.json({ success: true, data: inquiry })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'API Error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    await dbConnect()
    await Inquiry.findByIdAndDelete(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'API Error' }, { status: 500 })
  }
}
