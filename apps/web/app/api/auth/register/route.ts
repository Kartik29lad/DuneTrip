import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import User from '@/models/User'
import { handleApiError, ConflictError, ValidationError } from '@/middleware/errorHandler'
import { z } from 'zod'

const schema = z.object({
  name:     z.string().min(2).max(100),
  email:    z.string().email(),
  password: z.string().min(8).max(100),
  phone:    z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    await dbConnect()

    const body   = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors as Record<string, string[]>
      throw new ValidationError('Validation failed', errors)
    }

    const { name, email, password, phone } = parsed.data

    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) throw new ConflictError('An account with this email already exists')

    const user = await User.create({
      name:     name.trim(),
      email:    email.toLowerCase(),
      password,
      phone:    phone?.trim(),
      role:     'user',
      isActive: true,
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Account created successfully',
        data:    { id: user._id, name: user.name, email: user.email, role: user.role },
      },
      { status: 201 }
    )
  } catch (e) {
    return handleApiError(e)
  }
}
