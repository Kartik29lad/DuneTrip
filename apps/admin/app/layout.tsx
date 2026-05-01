import '../styles/globals.css'
import ClientLayoutWrapper from '../components/layout/AdminLayoutClient'

export const metadata = {
  title: 'DuneTrip Admin | Premium Dubai Transport',
  description: 'Manage fleet, bookings, and content for DuneTrip.',
}

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <ClientLayoutWrapper>{children}</ClientLayoutWrapper>
      </body>
    </html>
  )
}
