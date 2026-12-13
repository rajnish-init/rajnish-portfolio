import 'server-only'

import { MongoServerError, ObjectId } from 'mongodb'

import type { FieldErrors } from '@/lib/project-validation'

const OBJECT_ID_PATTERN = /^[0-9a-f]{24}$/i

export const noStore = { 'Cache-Control': 'no-store' }

export function jsonError(status: number, error: string, details?: FieldErrors): Response {
  return Response.json(details ? { error, details } : { error }, { status, headers: noStore })
}

// Strict 24-char hex check: ObjectId.isValid() also accepts any 12-character string.
export function parseObjectId(id: string): ObjectId | null {
  return OBJECT_ID_PATTERN.test(id) ? new ObjectId(id) : null
}

export async function readJsonBody(request: Request): Promise<{ ok: true; body: unknown } | { ok: false; response: Response }> {
  try {
    return { ok: true, body: await request.json() }
  } catch {
    return { ok: false, response: jsonError(400, 'Request body must be valid JSON.') }
  }
}

export function isDuplicateKeyError(error: unknown): boolean {
  return error instanceof MongoServerError && error.code === 11000
}

// Logs the real error server-side and returns a generic message, so hosts, credentials
// and stack traces never reach the client.
export function internalError(context: string, error: unknown): Response {
  console.error(context, error)
  return jsonError(500, 'Internal server error.')
}
