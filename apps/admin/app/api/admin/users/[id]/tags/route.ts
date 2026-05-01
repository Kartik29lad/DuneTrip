import type { NextRequest } from 'next/server'
import { PATCH as userTagsPatch } from '../../../../users/[id]/tags/route'


type Handler = (req: NextRequest, ctx: { params: { id: string } }) => Promise<Response>

export const PATCH: Handler = userTagsPatch as Handler
