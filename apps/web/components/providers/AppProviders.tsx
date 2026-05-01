'use client'

import { SessionProvider } from 'next-auth/react'
import { ToastProvider } from '@/context/ToastContext'
import { BookingProvider } from '@/context/BookingContext'

export default function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ToastProvider>
        <BookingProvider>{children}</BookingProvider>
      </ToastProvider>
    </SessionProvider>
  )
}
