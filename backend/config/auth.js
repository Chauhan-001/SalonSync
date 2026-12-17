import { randomBytes } from 'node:crypto'

const configuredSecret = process.env.JWT_SECRET

if (process.env.NODE_ENV === 'production' && !configuredSecret) {
  throw new Error('JWT_SECRET must be configured in production.')
}
//jwt secret
export const jwtSecret =
  configuredSecret || randomBytes(32).toString('hex');
//sessionDurationMs
export const sessionDurationMs = 24 * 60 * 60 * 1000;
