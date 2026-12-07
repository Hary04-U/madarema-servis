import type { Request, Response } from 'express'
import { payInvoice } from './invoices.service'
import { routeParam } from '../../utils/route-param'

export async function putInvoicePaid(request: Request, response: Response) {
  response.json(await payInvoice(routeParam(request, 'orderId')))
}
