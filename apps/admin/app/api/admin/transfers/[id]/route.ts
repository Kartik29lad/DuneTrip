import type { NextRequest } from 'next/server'
import { GET as transferGet, PATCH as transferPatch } from '../../../transfers/[id]/route'

type Handler = (req: NextRequest, ctx: { params: { id: string } }) => Promise<Response>

export const GET: Handler = transferGet as Handler
export const PATCH: Handler = transferPatch as Handler
