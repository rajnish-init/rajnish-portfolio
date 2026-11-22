// Hand-written validation for project request bodies. Pure functions with no server imports,
// so the same rules can be reused by a client-side form later.

import { SLUG_PATTERN } from '@/lib/slug'
import type { ProjectCreateInput, ProjectEditableFields, ProjectUpdateInput } from '@/types/project'

export type FieldErrors = Partial<Record<string, string>>
export type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: FieldErrors }

const LIMITS = {
  slug: 100,
  title: 200,
  description: 2000,
  stackItems: 30,
  stackItem: 50,
}

const EDITABLE_FIELDS: ReadonlyArray<keyof ProjectEditableFields> = ['slug', 'title', 'description', 'stack', 'order']

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown, field: string, max: number, errors: FieldErrors): string | undefined {
  if (typeof value !== 'string') {
    errors[field] = 'Must be a string.'
    return undefined
  }
  const trimmed = value.trim()
  if (!trimmed) errors[field] = 'Must not be empty.'
  else if (trimmed.length > max) errors[field] = `Must be at most ${max} characters.`
  return trimmed
}

function slug(value: unknown, errors: FieldErrors): string | undefined {
  const result = text(value, 'slug', LIMITS.slug, errors)
  if (result && !errors.slug && !SLUG_PATTERN.test(result)) {
    errors.slug = 'Use lowercase letters, numbers and single hyphens, e.g. "my-project".'
  }
  return result
}

function stack(value: unknown, errors: FieldErrors): string[] | undefined {
  if (!Array.isArray(value)) {
    errors.stack = 'Must be an array of strings.'
    return undefined
  }
  if (value.length > LIMITS.stackItems) {
    errors.stack = `Must have at most ${LIMITS.stackItems} items.`
    return undefined
  }
  const items: string[] = []
  for (const item of value) {
    if (typeof item !== 'string' || !item.trim() || item.trim().length > LIMITS.stackItem) {
      errors.stack = `Every item must be a non-empty string of at most ${LIMITS.stackItem} characters.`
      return undefined
    }
    items.push(item.trim())
  }
  return items
}

function order(value: unknown, errors: FieldErrors): number | undefined {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    errors.order = 'Must be a non-negative integer.'
    return undefined
  }
  return value
}

function unknownFields(body: Record<string, unknown>, errors: FieldErrors): void {
  for (const key of Object.keys(body)) {
    if (!(EDITABLE_FIELDS as ReadonlyArray<string>).includes(key)) errors[key] = 'Unknown field.'
  }
}

export function validateProjectCreate(body: unknown): ValidationResult<ProjectCreateInput> {
  if (!isPlainObject(body)) return { ok: false, errors: { body: 'Must be a JSON object.' } }

  const errors: FieldErrors = {}
  unknownFields(body, errors)
  for (const field of ['title', 'description', 'stack'] as const) {
    if (body[field] === undefined) errors[field] = 'Required.'
  }

  const value: ProjectCreateInput = {
    title: body.title === undefined ? '' : (text(body.title, 'title', LIMITS.title, errors) ?? ''),
    description: body.description === undefined ? '' : (text(body.description, 'description', LIMITS.description, errors) ?? ''),
    stack: body.stack === undefined ? [] : (stack(body.stack, errors) ?? []),
  }
  if (body.slug !== undefined) value.slug = slug(body.slug, errors)
  if (body.order !== undefined) value.order = order(body.order, errors)

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value }
}

export function validateProjectUpdate(body: unknown): ValidationResult<ProjectUpdateInput> {
  if (!isPlainObject(body)) return { ok: false, errors: { body: 'Must be a JSON object.' } }
  if (Object.keys(body).length === 0) {
    return { ok: false, errors: { body: `Provide at least one of: ${EDITABLE_FIELDS.join(', ')}.` } }
  }

  const errors: FieldErrors = {}
  unknownFields(body, errors)

  const value: ProjectUpdateInput = {}
  if (body.slug !== undefined) value.slug = slug(body.slug, errors)
  if (body.title !== undefined) value.title = text(body.title, 'title', LIMITS.title, errors)
  if (body.description !== undefined) value.description = text(body.description, 'description', LIMITS.description, errors)
  if (body.stack !== undefined) value.stack = stack(body.stack, errors)
  if (body.order !== undefined) value.order = order(body.order, errors)

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value }
}
