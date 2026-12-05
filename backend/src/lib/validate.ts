import type { ZodType } from 'zod'
import { badRequest } from './errors.js'

export function validate<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data)
  if (!result.success) {
    throw badRequest(result.error.issues[0]?.message ?? 'Dados inválidos')
  }
  return result.data
}
