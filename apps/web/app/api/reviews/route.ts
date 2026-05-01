import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import Review from '@/models/Review'
import { getSession } from '@/lib/session'
import { validateReviewSubmission } from '@/lib/reviewValidation'
import { handleApiError } from '@/middleware/errorHandler'

/**
 * GET /api/reviews
 * Fetch published reviews for a specific targetId
 */
export async function GET(req: NextRequest) {
  try {
    await dbConnect()
    const { searchParams } = new URL(req.url)
    const targetId = searchParams.get('targetId')
    const targetModel = searchParams.get('targetModel')

    const query: any = { isPublished: true }
    
    if (targetModel === 'Site') {
      query.targetModel = 'Site'
    } else if (targetId) {
      query.targetId = targetId
    } else {
      return NextResponse.json({ error: 'targetId or targetModel=Site is required' }, { status: 400 })
    }

    const reviews = await Review.find(query)
    .populate('userId', 'name avatar')
    .sort({ createdAt: -1 })
    .lean()

    return NextResponse.json(reviews)
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * POST /api/reviews
 * Submit a new review with anti-fraud validation
 */
export async function POST(req: NextRequest) {
  try {
    await dbConnect()
    const session = await getSession()

    if (!session?.user) {
      return NextResponse.json({ error: 'You must be logged in to leave a review.' }, { status: 401 })
    }

    const body = await req.json()
    const { targetId, targetModel, rating, comment, aspects } = body

    if (!targetModel || !rating) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (targetModel !== 'Site' && !targetId) {
      return NextResponse.json({ error: 'targetId is required for this model' }, { status: 400 })
    }

    // Anti-Fraud Validation
    const validation = await validateReviewSubmission(session.user.id, targetId, targetModel)

    if (!validation.isValid) {
      return NextResponse.json({ error: validation.reason }, { status: 403 })
    }

    // Create the review
    const review = await Review.create({
      userId:      session.user.id,
      targetId,
      targetModel,
      rating:      Number(rating),
      comment,
      aspects,
      isVerified:  validation.isVerified,
      isPublished: validation.isVerified // Auto-publish if verified? Or keep as false for admin?
    })

    return NextResponse.json({ 
      message: validation.isVerified 
        ? 'Review submitted and published!' 
        : 'Review submitted and pending moderation.',
      review 
    }, { status: 201 })

  } catch (error) {
    return handleApiError(error)
  }
}
