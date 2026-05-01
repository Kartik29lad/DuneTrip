import type { NextRequest } from 'next/server'
import { POST as userResetPost } from '../../../../users/[id]/reset-password/route'

type Handler = (req: NextRequest, ctx: { params: { id: string } }) => Promise<Response>

export const POST: Handler = userResetPost as Handler
