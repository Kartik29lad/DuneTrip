import { NextRequest } from 'next/server'
import dbConnect from '../../../../../../middleware/dbConnect'
import PriceRule from '../../../../../../models/PriceRule'
import { successResponse, handleApiError } from '@web/middleware/errorHandler'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const { id } = params
    const body = await req.json()
    const rule = await PriceRule.findByIdAndUpdate(id, body, { new: true, runValidators: true })
    if (!rule) throw new Error('Price rule not found')
    return successResponse(rule, 'Price rule updated')
  } catch (error) {
    return handleApiError(error)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const { id } = params
    const rule = await PriceRule.findByIdAndDelete(id)
    if (!rule) throw new Error('Price rule not found')
    return successResponse(null, 'Price rule deleted')
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PATCH(req: NextRequest, ctx: { params: { id: string } }) {
  return PUT(req, ctx)
}
