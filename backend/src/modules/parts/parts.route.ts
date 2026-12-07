import { Router } from 'express'
import { postPartOrder, putDelivery, putIssue } from './parts.controller'

export const partsRouter = Router()
partsRouter.post('/orders/:orderId', postPartOrder)
partsRouter.put('/:id/delivery', putDelivery)
partsRouter.put('/:id/issue', putIssue)
