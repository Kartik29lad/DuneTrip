import mongoose, { Schema, Model, Types } from 'mongoose'

export interface IVehicle {
  make:              string
  model:             string
  year:              number
  color:             string
  plateNumber:       string
  vin?:              string
  rideTypeId:        Types.ObjectId
  passengerCapacity: number
  luggageCapacity:   number
  images:            string[]
  isActive:          boolean
  maintenanceStatus: 'ready' | 'service_due' | 'in_service'
  registrationExpiry?: Date
  insuranceExpiry?:   Date
  lastServiceDate?:   Date
  nextServiceDate?:   Date
  notes?:             string
  specifications?:    Record<string, string>
  interiorFeatures?:  string[]
  technology?:        string[]
  safetyFeatures?:    string[]
  amenities?:         string[]
  bestFor?:           string[]
  createdAt:         Date
  updatedAt:         Date
}

const vehicleSchema = new Schema<IVehicle>(
  {
    make:              { type: String, required: true, trim: true },
    model:             { type: String, required: true, trim: true },
    year:              { type: Number, required: true, min: 2010 },
    color:             { type: String, required: true, trim: true },
    plateNumber:       { type: String, required: true, unique: true, uppercase: true, trim: true },
    vin:               { type: String, trim: true, uppercase: true },
    rideTypeId:        { type: Schema.Types.ObjectId, ref: 'RideType' },
    passengerCapacity: { type: Number, required: true, min: 1, default: 4 },
    luggageCapacity:   { type: Number, required: true, min: 0, default: 3 },
    images:            [{ type: String }],
    isActive:          { type: Boolean, default: true },
    maintenanceStatus: { type: String, enum: ['ready', 'service_due', 'in_service'], default: 'ready' },
    registrationExpiry:{ type: Date },
    insuranceExpiry:   { type: Date },
    lastServiceDate:   { type: Date },
    nextServiceDate:   { type: Date },
    notes:             { type: String, maxlength: 2000 },
    specifications:    { type: Map, of: String, default: {} },
    interiorFeatures:  [{ type: String }],
    technology:        [{ type: String }],
    safetyFeatures:    [{ type: String }],
    amenities:         [{ type: String }],
    bestFor:           [{ type: String }],
  },
  { timestamps: true }
)

vehicleSchema.virtual('name').get(function () {
  return `${this.year} ${this.make} ${this.model}`
})

vehicleSchema.index({ rideTypeId: 1 })

const Vehicle: Model<IVehicle> = mongoose.models.Vehicle ?? mongoose.model<IVehicle>('Vehicle', vehicleSchema)
export default Vehicle
