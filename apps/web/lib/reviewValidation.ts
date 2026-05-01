import TransferBooking from '@/models/TransferBooking'
import User from '@/models/User'
import Review from '@/models/Review'
import { Types } from 'mongoose'

interface ValidationResult {
  isValid: boolean
  isVerified: boolean
  reason?: string
}

/**
 * Validates if a user can leave a review for a specific target (Hotel/Attraction).
 * Checks for:
 * 1. User existence and active status.
 * 2. Fraud flags.
 * 3. Completed bookings linked to the target.
 */
export async function validateReviewSubmission(
  userId: string,
  targetId?: string,
  targetModel: 'Hotel' | 'Attraction' | 'Driver' | 'Site' = 'Site'
): Promise<ValidationResult> {
  try {
    const userObjectId = new Types.ObjectId(userId)
    
    // 1. Check User
    const user = await User.findById(userId)
    if (!user || !user.isActive) {
      return { isValid: false, isVerified: false, reason: 'User is inactive or not found.' }
    }

    if (user.fraudFlag) {
      return { isValid: false, isVerified: false, reason: 'Account flagged for suspicious activity.' }
    }

    // 2. Check for duplicate review
    const duplicateQuery: any = { userId, targetModel }
    if (targetId) duplicateQuery.targetId = targetId
    
    const existingReview = await Review.findOne(duplicateQuery)
    if (existingReview) {
      return { isValid: false, isVerified: false, reason: 'You have already reviewed this.' }
    }

    // 3. Check for Verified Booking
    if (targetModel === 'Site') {
      // For site reviews, we check if the user has ANY completed booking
      const booking = await TransferBooking.findOne({
        userId: userObjectId,
        status: 'completed',
      })

      if (!booking) {
        return { 
          isValid: true, 
          isVerified: false, 
          reason: 'Attend a journey with us to leave a verified brand review.' 
        }
      }
    } else {
      // For specific targets (Hotel/Attraction), check for a link
      const targetObjectId = new Types.ObjectId(targetId)
      const booking = await TransferBooking.findOne({
        userId: userObjectId,
        status: 'completed',
        $or: [
          { 'pickupLocation.refId': targetObjectId },
          { 'destination.refId': targetObjectId }
        ]
      })

      if (!booking) {
        return { 
          isValid: true, 
          isVerified: false, 
          reason: 'No completed booking found for this location.' 
        }
      }
    }

    return { isValid: true, isVerified: true }
  } catch (error) {
    console.error('Review Validation Error:', error)
    return { isValid: false, isVerified: false, reason: 'An error occurred during validation.' }
  }
}
