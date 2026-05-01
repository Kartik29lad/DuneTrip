import { NextResponse } from 'next/server'

// ── Custom Error Classes ──────────────────────────────────────────────────────

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(404, `${resource} not found`, 'NOT_FOUND')
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(401, message, 'UNAUTHORIZED')
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Access denied') {
    super(403, message, 'FORBIDDEN')
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource already exists') {
    super(409, message, 'CONFLICT')
  }
}

export class ValidationError extends AppError {
  constructor(
    message = 'Validation failed',
    public errors?: Record<string, string[]>
  ) {
    super(400, message, 'VALIDATION_ERROR')
  }
}

function hasValidationErrors(
  error: object
): error is { errors: Record<string, { message: string }> } {
  return 'errors' in error && typeof error.errors === 'object' && error.errors !== null
}

// ── Response Helpers ──────────────────────────────────────────────────────────

export function successResponse<T>(data: T, message = 'Success', status = 200) {
  return NextResponse.json({ success: true, message, data }, { status })
}

export function paginatedResponse<T>(
  data:       T[],
  total:      number,
  page:       number,
  limit:      number,
  message = 'Success',
  meta?: Record<string, unknown>
) {
  const totalPages  = Math.ceil(total / limit)
  return NextResponse.json({
    success: true,
    message,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
    ...(meta ? { meta } : {}),
  })
}

// ── Error Handler ─────────────────────────────────────────────────────────────

export function handleApiError(error: unknown) {
  console.error('[API Error]', error)

  if (error instanceof AppError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        code:    error.code,
        ...((error as ValidationError).errors ? { errors: (error as ValidationError).errors } : {}),
      },
      { status: error.statusCode }
    )
  }

  // Mongoose duplicate key
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code: number }).code === 11000
  ) {
    const field = Object.keys((error as { keyPattern?: Record<string, unknown> }).keyPattern ?? {})[0] ?? 'field'
    return NextResponse.json(
      { success: false, message: `${field} already exists`, code: 'DUPLICATE_KEY' },
      { status: 409 }
    )
  }

  // Mongoose validation error
  if (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name: string }).name === 'ValidationError' &&
    hasValidationErrors(error)
  ) {
    const errors = Object.fromEntries(
      Object.entries(error.errors).map(([k, v]) => [k, [v.message]])
    )
    return NextResponse.json(
      { success: false, message: 'Validation failed', code: 'VALIDATION_ERROR', errors },
      { status: 400 }
    )
  }

  return NextResponse.json(
    { success: false, message: 'Internal server error', code: 'INTERNAL_ERROR' },
    { status: 500 }
  )
}
