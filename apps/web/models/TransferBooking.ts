import mongoose, { Schema, Document, Model, Types } from 'mongoose'

export type BookingStatus =
  | 'scheduled' | 'driver_assigned' | 'driver_arriving'
  | 'in_progress' | 'completed' | 'cancelled'

export interface IBookingLocation {
  name:         string
  address:      string
  type:         'airport' | 'hotel' | 'attraction' | 'custom'
  refId?:       Types.ObjectId
  coordinates?: [number, number]
}

export interface ITransferBooking extends Document {
  bookingRef:      string
  userId?:         Types.ObjectId
  rideTypeId:      Types.ObjectId
  driverId?:       Types.ObjectId
  vehicleId?:      Types.ObjectId
  transferType:    string
  status:          BookingStatus
  pickupLocation:  IBookingLocation
  destination:     IBookingLocation
  legs?:           { pickupLocation: IBookingLocation; destination: IBookingLocation; pickupTime: Date }[]
  pickupTime:      Date
  flightNumber?:   string
  passengerCount:  number
  luggageCount:    number
  addOns?:         { meetAndGreet?: boolean; extraLuggageBags?: number }
  priceBreakdown?: {
    basePrice:        number
    distanceCharge:   number
    airportSurcharge: number
    nightSurcharge:   number
    waitSurcharge:    number
    addOnsCharge:     number
    totalPrice:       number
    currency:         string
    distanceKm:       number
  }
  price:           number
  currency:        string
  fxRate?:         number
  waitBufferMins?: number
  plannedWaitMins?: number
  specialRequests?: string
  isRoundTrip:     boolean
  isGuest:         boolean
  guestEmail?:     string
  guestPhone?:     string
  couponCode?:     string
  discountAmount?: number
  paymentMethod:   'card' | 'cash'
  paymentStatus:   'pending' | 'paid' | 'failed'
  statusHistory:   { status: BookingStatus; timestamp: Date; note?: string }[]
  createdAt:       Date
  updatedAt:       Date
}

const locationSchema = new Schema<IBookingLocation>(
  {
    name:        { type: String, required: true },
    address:     { type: String, required: true },
    type:        { type: String, enum: ['airport','hotel','attraction','custom'], required: true },
    refId:       { type: Schema.Types.ObjectId },
    coordinates: { type: [Number] },
  },
  { _id: false }
)

const transferBookingSchema = new Schema<ITransferBooking>(
  {
    bookingRef: {
      type:    String,
      unique:  true,
      default: () => `DT-${Date.now()}-${Math.random().toString(36).substring(2,7).toUpperCase()}`,
    },
    userId:    { type: Schema.Types.ObjectId, ref: 'User' },
    isGuest:   { type: Boolean, default: false },
    guestEmail:{ type: String, lowercase: true, trim: true },
    guestPhone:{ type: String, trim: true },
    rideTypeId:{ type: Schema.Types.ObjectId, ref: 'RideType',required: true },
    driverId:  { type: Schema.Types.ObjectId, ref: 'Driver'  },
    vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle' },
    transferType: {
      type:    String,
      required: true,
      enum:    [
        'airport_to_hotel','airport_to_attraction','airport_to_airport','airport_to_custom',
        'hotel_to_airport','hotel_to_hotel','hotel_to_attraction','hotel_to_custom',
        'attraction_to_airport','attraction_to_hotel','attraction_to_attraction','attraction_to_custom',
        'custom_to_airport','custom_to_hotel','custom_to_attraction','custom_to_custom',
        'point_to_point',
      ],
    },
    status: {
      type:    String,
      enum:    ['scheduled','driver_assigned','driver_arriving','in_progress','completed','cancelled'],
      default: 'scheduled',
    },
    pickupLocation: { type: locationSchema, required: true },
    destination:    { type: locationSchema, required: true },
    legs: [
      {
        pickupLocation: { type: locationSchema, required: true },
        destination:    { type: locationSchema, required: true },
        pickupTime:     { type: Date, required: true },
        _id:            false,
      },
    ],
    pickupTime:     { type: Date, required: true },
    flightNumber:   { type: String, trim: true, uppercase: true },
    passengerCount: { type: Number, required: true, min: 1, default: 1 },
    luggageCount:   { type: Number, required: true, min: 0, default: 1 },
    addOns: {
      meetAndGreet:     { type: Boolean, default: false },
      extraLuggageBags: { type: Number, min: 0, default: 0 },
    },
    priceBreakdown: {
      basePrice:        Number,
      distanceCharge:   Number,
      airportSurcharge: Number,
      nightSurcharge:   Number,
      waitSurcharge:    Number,
      addOnsCharge:     Number,
      totalPrice:       Number,
      currency:         String,
      distanceKm:       Number,
    },
    price:          { type: Number, required: true, min: 0 },
    currency:       { type: String, default: 'AED' },
    fxRate:         { type: Number, default: 1 },
    waitBufferMins: { type: Number, default: 15 },
    plannedWaitMins:{ type: Number, default: 0 },
    specialRequests:{ type: String, maxlength: 500 },
    isRoundTrip:    { type: Boolean, default: false },
    statusHistory:  [
      {
        status:    { type: String },
        timestamp: { type: Date, default: Date.now },
        note:      { type: String },
        _id:       false,
      },
    ],
    paymentMethod: {
      type:     String,
      enum:     ['card', 'cash'],
      required: true,
      default:  'cash',
    },
    paymentStatus: {
      type:     String,
      enum:     ['pending', 'paid', 'failed'],
      default:  'pending',
    },
    couponCode: { type: String, uppercase: true, trim: true },
    discountAmount: { type: Number, default: 0 },
  },
  { timestamps: true }
)

// Auto-push to statusHistory on status change
transferBookingSchema.pre('save', function (next) {
  if (this.isModified('status')) {
    this.statusHistory.push({ status: this.status, timestamp: new Date() })
  }
  next()
})

transferBookingSchema.index({ userId: 1, createdAt: -1 })
transferBookingSchema.index({ status: 1 })
transferBookingSchema.index({ driverId: 1 })
transferBookingSchema.index({ pickupTime: 1 })

const TransferBooking: Model<ITransferBooking> =
  mongoose.models.TransferBooking ?? mongoose.model<ITransferBooking>('TransferBooking', transferBookingSchema)
export default TransferBooking
