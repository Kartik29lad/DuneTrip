import type { NextRequest } from 'next/server'
import { GET as vehicleGet, PATCH as vehiclePatch, DELETE as vehicleDelete } from '../../../vehicles/[id]/route'

type Handler = (req: NextRequest, ctx: { params: { id: string } }) => Promise<Response>

export const GET: Handler = vehicleGet as Handler
export const PATCH: Handler = vehiclePatch as Handler
export const DELETE: Handler = vehicleDelete as Handler
