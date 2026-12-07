import { Router } from 'express'
import { putInvoicePaid } from './invoices.controller'

export const invoicesRouter = Router()
invoicesRouter.put('/:orderId/paid', putInvoicePaid)
