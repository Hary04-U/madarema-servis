import { Router } from 'express'
import { getWorkOrders, postWorkOrder } from './work-orders.controller'

export const workOrdersRouter = Router()
workOrdersRouter.get('/', getWorkOrders)
workOrdersRouter.post('/', postWorkOrder)
