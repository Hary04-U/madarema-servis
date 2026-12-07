import { Router } from 'express'
import { postQualityCheck } from './quality-checks.controller'

export const qualityChecksRouter = Router()
qualityChecksRouter.post('/:orderId', postQualityCheck)
