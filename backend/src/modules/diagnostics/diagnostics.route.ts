import { Router } from 'express'
import { postDiagnostic, postWorkItem, postFinishRepair } from './diagnostics.controller'

export const diagnosticsRouter = Router()
diagnosticsRouter.post('/:orderId', postDiagnostic)
diagnosticsRouter.post('/:orderId/items', postWorkItem)
diagnosticsRouter.post('/:orderId/finish', postFinishRepair)
