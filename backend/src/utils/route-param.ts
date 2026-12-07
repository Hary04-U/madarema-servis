import type { Request } from 'express'
import { AppError } from '../../../shared/src/error/app-error'

export function routeParam(request: Request, name: string): string {
  const value = request.params[name]
  if (typeof value === 'string') return value
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0]
  throw new AppError(`Chybí parametr ${name}.`, 400)
}
