import { NextRequest } from 'next/server'
import { GET as vehicleGet, POST as vehiclePost } from '../../vehicles/route'

export const GET = vehicleGet
export const POST = vehiclePost
