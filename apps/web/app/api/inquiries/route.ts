import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import { Inquiry } from '@/models'
import { sendEmail } from '@/services/emailService'
import { getAdminInquiryAlertHtml } from '@/services/emailTemplates'

export async function POST(req: NextRequest) {
  try {
    await dbConnect()
    const body = await req.json()
    const { name, email, phone, subject, message, source = 'contact', metadata = {} } = body

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
    }

    // 1. Save to Database
    const inquiry = await Inquiry.create({
      name,
      email,
      phone,
      subject,
      message,
      source,
      metadata
    })

    // 2. Send Email to Admin (Dunetrip84@gmail.com)
    const adminHtml = getAdminInquiryAlertHtml({
      name,
      email,
      subject,
      message,
      source
    })

    await sendEmail({
      to: process.env.ADMIN_EMAIL || process.env.SMTP_USER || process.env.EMAIL_USER || 'Dunetrip84@gmail.com',
      subject: `New Inquiry: ${subject}`,
      html: adminHtml,
      replyTo: email
    })

    return NextResponse.json({ 
      success: true, 
      message: 'Inquiry submitted successfully',
      data: inquiry 
    })
  } catch (error) {
    console.error('[API/Inquiries] Error:', error)
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 })
  }
}
