import jwt from 'jsonwebtoken'
import { env } from '../env.js'

const TOKEN_EXPIRATION = '7d'

export function signToken(userId: string) {
  return jwt.sign({}, env.JWT_SECRET, { subject: userId, expiresIn: TOKEN_EXPIRATION })
}

export function getUserIdFromAuthHeader(header: string | null): string | null {
  if (!header) return null
  const [scheme, token] = header.split(' ')
  if (scheme?.toLowerCase() !== 'bearer' || !token) return null

  try {
    const payload = jwt.verify(token, env.JWT_SECRET)
    return typeof payload.sub === 'string' ? payload.sub : null
  } catch {
    return null
  }
}
