import { wrapInLuxuryTemplate } from './emailService'

function escapeHtml(value: unknown) {
  const safe = String(value ?? '')
  return safe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Template for Booking Confirmation (to Guest)
 */
export function getBookingConfirmationHtml(data: {
  bookingId: string
  customerName: string
  pickupDetails: string
  dropoffDetails: string
  date: string
  vehicle: string
  totalPrice: string
}) {
  const content = `
    <p>Dear ${data.customerName},</p>
    <p>Thank you for choosing DuneTrip. Your luxury transfer booking has been confirmed. We look forward to providing you with an exceptional journey.</p>
    
    <div class="details-box">
      <div class="detail-row">
        <span class="detail-label">Booking Reference:</span>
        <span class="highlight">#${data.bookingId}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Vehicle Class:</span>
        <span class="highlight">${data.vehicle}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Date & Time:</span>
        <span class="highlight">${data.date}</span>
      </div>
      <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #c9a84c11;">
        <p style="margin: 0; font-size: 12px; opacity: 0.5; text-transform: uppercase;">Route</p>
        <p style="margin: 5px 0 0 0; font-size: 14px;"><strong>From:</strong> ${data.pickupDetails}</p>
        <p style="margin: 3px 0 0 0; font-size: 14px;"><strong>To:</strong> ${data.dropoffDetails}</p>
      </div>
      <div style="margin-top: 15px; padding-top: 15px; border-top: 2px solid #c9a84c33; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 16px; font-weight: bold;">TOTAL PRICE</span>
        <span style="font-size: 20px; font-weight: bold; color: #c9a84c;">${data.totalPrice}</span>
      </div>
    </div>
    
    <p>You can view your booking details or request changes through your personal dashboard at any time.</p>
    
    <div style="text-align: center;">
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/bookings/${data.bookingId}" class="button">View My Booking</a>
    </div>
    
    <p style="margin-top: 30px; font-size: 14px; opacity: 0.8;">
      Questions? Simply reply to this email or reach us at <span class="highlight">+91 7069135322</span>.
    </p>
  `
  return wrapInLuxuryTemplate(content, 'Your Dubai Journey is Confirmed')
}

/**
 * Template for New Inquiry Notification (to Admin)
 */
export function getAdminInquiryAlertHtml(data: {
  name: string
  email: string
  subject: string
  message: string
  source: string
}) {
  const content = `
    <p>A new inquiry has been received through the <strong>${data.source}</strong> channel.</p>
    
    <div class="details-box">
      <p style="margin: 0 0 10px 0;"><strong>Guest:</strong> ${data.name} (${data.email})</p>
      <p style="margin: 0 0 10px 0;"><strong>Subject:</strong> ${data.subject}</p>
      <p style="margin: 0; white-space: pre-wrap; font-style: italic;">"${data.message}"</p>
    </div>
    
    <div style="text-align: center;">
      <a href="${process.env.NEXT_PUBLIC_ADMIN_URL}/inquiries" class="button">Manage Inquiry</a>
    </div>
  ` 
  return wrapInLuxuryTemplate(content, 'New Guest Inquiry Received')
}

export function getTransferReceiptHtml(data: {
  bookingRef: string
  customerName: string
  pickupDetails: string
  dropoffDetails: string
  pickupTime: string
  vehicle: string
  passengerCount: number
  luggageCount: number
  totalPrice: string
  paymentStatus: string
  bookingStatus: string
  supportEmail?: string
  supportPhone?: string
  bookingUrl?: string
}) {
  const content = `
    <p>Dear ${escapeHtml(data.customerName)},</p>
    <p>Your DuneTrip receipt is ready. We've attached the key booking details below for your records.</p>

    <div class="details-box">
      <div class="detail-row"><span class="detail-label">Receipt:</span><span class="highlight">#${escapeHtml(data.bookingRef)}</span></div>
      <div class="detail-row"><span class="detail-label">Payment:</span><span class="highlight">${escapeHtml(data.paymentStatus)}</span></div>
      <div class="detail-row"><span class="detail-label">Status:</span><span class="highlight">${escapeHtml(data.bookingStatus)}</span></div>
      <div class="detail-row"><span class="detail-label">Vehicle:</span><span class="highlight">${escapeHtml(data.vehicle)}</span></div>
      <div class="detail-row"><span class="detail-label">Pickup Time:</span><span class="highlight">${escapeHtml(data.pickupTime)}</span></div>
      <div class="detail-row"><span class="detail-label">Passengers:</span><span class="highlight">${escapeHtml(data.passengerCount)}</span></div>
      <div class="detail-row"><span class="detail-label">Luggage:</span><span class="highlight">${escapeHtml(data.luggageCount)}</span></div>
      <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #c9a84c11;">
        <p style="margin: 0; font-size: 12px; opacity: 0.5; text-transform: uppercase;">Route</p>
        <p style="margin: 5px 0 0 0; font-size: 14px;"><strong>From:</strong> ${escapeHtml(data.pickupDetails)}</p>
        <p style="margin: 3px 0 0 0; font-size: 14px;"><strong>To:</strong> ${escapeHtml(data.dropoffDetails)}</p>
      </div>
      <div style="margin-top: 15px; padding-top: 15px; border-top: 2px solid #c9a84c33; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 16px; font-weight: bold;">TOTAL PRICE</span>
        <span style="font-size: 20px; font-weight: bold; color: #c9a84c;">${escapeHtml(data.totalPrice)}</span>
      </div>
    </div>

    <p>If you need a change or have a question, reply to this email or contact our concierge team below.</p>

    <div style="text-align: center;">
      <a href="${escapeHtml(data.bookingUrl || process.env.NEXT_PUBLIC_APP_URL || 'https://dunetrip.ae')}" class="button">View Booking</a>
    </div>

    <p style="margin-top: 30px; font-size: 14px; opacity: 0.8;">
      Support: <span class="highlight">${escapeHtml(data.supportEmail || 'concierge@dunetrip.ae')}</span>
      ${data.supportPhone ? `&nbsp;&nbsp;|&nbsp;&nbsp;<span class="highlight">${escapeHtml(data.supportPhone)}</span>` : ''}
    </p>
  `

  return wrapInLuxuryTemplate(content, 'Your DuneTrip Receipt')
}

export function getWelcomeBackLoginHtml(data: {
  customerName: string
  loginTime: string
  supportEmail?: string
  accountUrl?: string
}) {
  const content = `
    <p>Dear ${escapeHtml(data.customerName)},</p>
    <p>Welcome back to DuneTrip. This email confirms a successful sign in to your account.</p>

    <div class="details-box">
      <div class="detail-row">
        <span class="detail-label">Sign-in Time:</span>
        <span class="highlight">${escapeHtml(data.loginTime)}</span>
      </div>
    </div>

    <p>If this was you, no action is needed.</p>
    <p>If this wasn't you, please reset your password immediately and contact our concierge support team.</p>

    <div style="text-align: center;">
      <a href="${escapeHtml(data.accountUrl || process.env.NEXT_PUBLIC_APP_URL || 'https://dunetrip.ae')}" class="button">Open My Account</a>
    </div>

    <p style="margin-top: 30px; font-size: 14px; opacity: 0.8;">
      Support: <span class="highlight">${escapeHtml(data.supportEmail || 'concierge@dunetrip.ae')}</span>
    </p>
  `

  return wrapInLuxuryTemplate(content, 'Welcome Back to DuneTrip')
}

export function getDriverJobOfferHtml(data: {
  driverName: string
  bookingRef: string
  pickupDetails: string
  dropoffDetails: string
  pickupTime: string
  vehicle: string
  totalPrice: string
  acceptUrl: string
}) {
  const content = `
    <p>Dear ${escapeHtml(data.driverName)},</p>
    <p>A new transfer job is available in the DuneTrip dispatch queue.</p>

    <div class="details-box">
      <div class="detail-row"><span class="detail-label">Job Ref:</span><span class="highlight">#${escapeHtml(data.bookingRef)}</span></div>
      <div class="detail-row"><span class="detail-label">Vehicle Class:</span><span class="highlight">${escapeHtml(data.vehicle)}</span></div>
      <div class="detail-row"><span class="detail-label">Pickup Time:</span><span class="highlight">${escapeHtml(data.pickupTime)}</span></div>
      <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #c9a84c11;">
        <p style="margin: 0; font-size: 12px; opacity: 0.5; text-transform: uppercase;">Route</p>
        <p style="margin: 5px 0 0 0; font-size: 14px;"><strong>From:</strong> ${escapeHtml(data.pickupDetails)}</p>
        <p style="margin: 3px 0 0 0; font-size: 14px;"><strong>To:</strong> ${escapeHtml(data.dropoffDetails)}</p>
      </div>
      <div style="margin-top: 15px; padding-top: 15px; border-top: 2px solid #c9a84c33; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 16px; font-weight: bold;">TRIP VALUE</span>
        <span style="font-size: 20px; font-weight: bold; color: #c9a84c;">${escapeHtml(data.totalPrice)}</span>
      </div>
    </div>

    <p>This offer is first-accept, first-assign.</p>

    <div style="text-align: center;">
      <a href="${escapeHtml(data.acceptUrl)}" class="button">Accept This Job</a>
    </div>
  `

  return wrapInLuxuryTemplate(content, 'New Transfer Job Available')
}
