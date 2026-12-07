import { Router } from 'express'
import { postDecision, postExtraWork, postTimeout } from './extra-works.controller'

export const extraWorksRouter = Router()
extraWorksRouter.post('/orders/:orderId', postExtraWork)
extraWorksRouter.post('/:id/decision', postDecision)
extraWorksRouter.post('/:id/timeout', postTimeout)
