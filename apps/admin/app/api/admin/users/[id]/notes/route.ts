import type { NextRequest } from 'next/server'
import { POST as userNotesPost } from '../../../../users/[id]/notes/route'

type Handler = (req: NextRequest, ctx: { params: { id: string } }) => Promise<Response>

export const POST: Handler = userNotesPost as Handler
