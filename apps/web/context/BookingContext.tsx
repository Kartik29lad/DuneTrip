'use client'

import { createContext, useContext, useReducer, ReactNode } from 'react'

export interface BookingLocation {
  name: string
  address: string
  type: 'airport' | 'hotel' | 'attraction' | 'custom'
  refId?: string
  coordinates?: { lat: number; lng: number }
}

export interface BookingState {
  step: 1 | 2 | 3 | 4
  transferType: string
  pickupLocation: BookingLocation | null
  destination: BookingLocation | null
  pickupTime: string
  flightNumber: string
  passengerCount: number
  luggageCount: number
  rideTypeId: string
  specialRequests: string
  priceEstimate: number | null
  isRoundTrip: boolean
}

type BookingAction =
  | { type: 'SET_STEP'; payload: 1 | 2 | 3 | 4 }
  | { type: 'SET_FIELD'; field: keyof BookingState; value: unknown }
  | { type: 'SET_PICKUP'; payload: BookingLocation }
  | { type: 'SET_DESTINATION'; payload: BookingLocation }
  | { type: 'SET_PRICE'; payload: number }
  | { type: 'RESET' }

const initialState: BookingState = {
  step: 1,
  transferType: 'airport_to_hotel',
  pickupLocation: null,
  destination: null,
  pickupTime: '',
  flightNumber: '',
  passengerCount: 1,
  luggageCount: 1,
  rideTypeId: '',
  specialRequests: '',
  priceEstimate: null,
  isRoundTrip: false,
}

function reducer(state: BookingState, action: BookingAction): BookingState {
  switch (action.type) {
    case 'SET_STEP':     return { ...state, step: action.payload }
    case 'SET_FIELD':    return { ...state, [action.field]: action.value }
    case 'SET_PICKUP':   return { ...state, pickupLocation: action.payload }
    case 'SET_DESTINATION': return { ...state, destination: action.payload }
    case 'SET_PRICE':    return { ...state, priceEstimate: action.payload }
    case 'RESET':        return { ...initialState }
    default:             return state
  }
}

const BookingContext = createContext<{
  state: BookingState
  dispatch: React.Dispatch<BookingAction>
} | null>(null)

export function BookingProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  return (
    <BookingContext.Provider value={{ state, dispatch }}>
      {children}
    </BookingContext.Provider>
  )
}

export function useBooking() {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error('useBooking must be used within BookingProvider')
  return ctx
}
