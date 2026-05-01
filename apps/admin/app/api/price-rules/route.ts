import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '../../../../../middleware/dbConnect'
import PriceRule from '../../../../../models/PriceRule'
import { successResponse, handleApiError } from '@web/middleware/errorHandler'

export async function GET() {
  try {
    await dbConnect()
    const rules = await PriceRule.find({}).sort({ priority: -1, createdAt: -1 }).lean()
    return successResponse(rules, 'Price rules loaded')
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect()
    const body = await req.json()
    const rule = await PriceRule.create(body)
    return successResponse(rule, 'Price rule created')
  } catch (error) {
    return handleApiError(error)
  }
}
