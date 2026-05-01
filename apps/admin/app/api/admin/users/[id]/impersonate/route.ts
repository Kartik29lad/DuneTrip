import type { NextRequest } from 'next/server'
import { POST as userImpersonatePost } from '../../../../users/[id]/impersonate/route'

type Handler = (req: NextRequest, ctx: { params: { id: string } }) => Promise<Response>

export const POST: Handler = userImpersonatePost as Handler
