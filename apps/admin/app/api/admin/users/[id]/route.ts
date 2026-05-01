import type { NextRequest } from 'next/server'
import { GET as userGet, PATCH as userPatch, DELETE as userDelete } from '../../../users/[id]/route'

type Handler = (req: NextRequest, ctx: { params: { id: string } }) => Promise<Response>

export const GET: Handler = userGet as Handler
export const PATCH: Handler = userPatch as Handler
export const DELETE: Handler = userDelete as Handler
