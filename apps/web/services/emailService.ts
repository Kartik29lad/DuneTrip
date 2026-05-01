import nodemailer from 'nodemailer'

const smtpHost = process.env.SMTP_HOST
const smtpPort = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined
const smtpUser = process.env.SMTP_USER
const smtpPass = process.env.SMTP_PASS

const useSmtp = Boolean(smtpHost && smtpPort && smtpUser && smtpPass)

const transporter = useSmtp
  ? nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    })
  : nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'Dunetrip84@gmail.com',
        pass: process.env.EMAIL_PASS, // User must provide an App Password
      },
    })

interface EmailOptions {
  to: string
  subject: string
  html: string
  replyTo?: string
}

/**
 * Sends a branded luxury email via Gmail SMTP
 */
export async function sendEmail({ to, subject, html, replyTo }: EmailOptions) {
  try {
    const fromAddress = smtpUser || process.env.EMAIL_USER || 'Dunetrip84@gmail.com'
    const from = `"DuneTrip Premium" <${fromAddress}>`
    
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      html,
      replyTo: replyTo || fromAddress,
    })

    console.log('[EmailService] Message sent: %s', info.messageId)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('[EmailService] Error sending email:', error)
    return { success: false, error }
  }
}

/**
 * Standard Luxury Email Wrapper (HTML)
 */
export function wrapInLuxuryTemplate(content: string, title?: string) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=DM+Sans:wght@400;700&display=swap');
        body { margin: 0; padding: 0; font-family: 'DM Sans', Arial, sans-serif; background-color: #050b14; color: #f0e6d0; }
        .wrapper { width: 100%; max-width: 600px; margin: 0 auto; background-color: #0a1628; border: 1px solid #c9a84c33; }
        .header { padding: 40px 20px; text-align: center; border-bottom: 1px solid #c9a84c22; background: linear-gradient(to bottom, #0a1628, #050b14); }
        .logo { font-family: 'Cormorant Garamond', serif; font-size: 32px; letter-spacing: 2px; color: #f0e6d0; text-decoration: none; }
        .logo span { color: #c9a84c; }
        .content { padding: 40px 30px; line-height: 1.6; font-size: 16px; }
        .content h1 { font-family: 'Cormorant Garamond', serif; font-size: 28px; color: #c9a84c; margin-bottom: 25px; margin-top: 0; }
        .footer { padding: 30px; text-align: center; font-size: 11px; color: #f0e6d066; border-top: 1px solid #c9a84c11; letter-spacing: 1px; }
        .button { display: inline-block; padding: 14px 30px; background-color: #c9a84c; color: #0a1628; text-decoration: none; border-radius: 4px; font-weight: bold; margin-top: 20px; text-transform: uppercase; letter-spacing: 1px; }
        .highlight { color: #c9a84c; font-weight: bold; }
        .details-box { background-color: #ffffff05; border: 1px solid #c9a84c15; padding: 20px; margin: 25px 0; border-radius: 8px; }
        .detail-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
        .detail-label { opacity: 0.5; }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="header">
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://dunetrip.ae'}" class="logo">DUNE<span>TRIP</span></a>
        </div>
        <div class="content">
          ${title ? `<h1>${title}</h1>` : ''}
          ${content}
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} DUNETRIP LUXURY SERVICES DUBAI<br>
          RIDE &bull; STAY &bull; EXPLORE<br><br>
          <a href="mailto:Dunetrip84@gmail.com" style="color: #c9a84c; text-decoration: none;">Dunetrip84@gmail.com</a>
        </div>
      </div>
    </body>
    </html>
  `
}
