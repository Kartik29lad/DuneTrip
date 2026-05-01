import { NextRequest } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import Driver from '@/models/Driver'
import TransferBooking from '@/models/TransferBooking'
import { verifyDriverJobClaimToken } from '@/lib/driverJobClaim'

function htmlPage(title: string, message: string) {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title}</title>
  <style>
    body { margin: 0; font-family: "DM Sans", Arial, sans-serif; background: #081426; color: #f0e6d0; }
    .wrap { min-height: 100vh; display: grid; place-items: center; padding: 24px; }
    .card { max-width: 560px; width: 100%; background: #0f1f38; border: 1px solid rgba(201,168,76,0.25); border-radius: 18px; padding: 24px; }
    h1 { margin: 0 0 8px; color: #c9a84c; font-size: 26px; }
    p { margin: 0; line-height: 1.55; color: rgba(240,230,208,0.9); }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <h1>${title}</h1>
      <p>${message}</p>
    </div>
  </div>
</body>
</html>`
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  const { id } = await params
  const url = new URL(req.url)
  const driverId = url.searchParams.get('driver') || ''
  const token = url.searchParams.get('token') || ''

  if (!driverId || !token) {
    return new Response(htmlPage('Invalid Claim Link', 'This assignment link is incomplete.'), {
      status: 400,
      headers: { 'content-type': 'text/html; charset=utf-8' },
    })
  }

  const claim = verifyDriverJobClaimToken(token)
  if (!claim || claim.bookingId !== id || claim.driverId !== driverId) {
    return new Response(htmlPage('Invalid Claim Link', 'This assignment link is invalid or expired.'), {
      status: 400,
      headers: { 'content-type': 'text/html; charset=utf-8' },
    })
  }

  await dbConnect()

  const driver = await Driver.findById(driverId).select('name isAvailable isVerified vehicleId').lean()
  if (!driver || !driver.isAvailable || !driver.isVerified) {
    return new Response(
      htmlPage('Driver Not Eligible', 'Your profile is not eligible for instant claim right now.'),
      { status: 403, headers: { 'content-type': 'text/html; charset=utf-8' } }
    )
  }

  const setFields: Record<string, unknown> = {
    driverId: driver._id,
    status: 'driver_assigned',
  }
  if (driver.vehicleId) setFields.vehicleId = driver.vehicleId

  const updateResult = await TransferBooking.updateOne(
    {
      _id: id,
      status: 'scheduled',
      $or: [{ driverId: { $exists: false } }, { driverId: null }],
    },
    {
      $set: setFields,
      $push: {
        statusHistory: {
          status: 'driver_assigned',
          timestamp: new Date(),
          note: `Claimed by driver ${String(driver._id)}`,
        },
      },
    }
  )

  if (updateResult.modifiedCount > 0) {
    return new Response(
      htmlPage('Job Assigned', `You have successfully claimed this transfer job.`),
      { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } }
    )
  }

  return new Response(
    htmlPage('Already Taken', 'This transfer has already been claimed by another driver.'),
    { status: 409, headers: { 'content-type': 'text/html; charset=utf-8' } }
  )
}
