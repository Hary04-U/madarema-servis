import type { Request, Response } from 'express'
import { z } from 'zod'
import { confirmDelivery, createPartOrder, issuePart } from './parts.service'
import { routeParam } from '../../utils/route-param'

const deliverySchema = z.object({ dodaciList: z.string().min(2) })

export async function postPartOrder(request: Request, response: Response) {
  response.status(201).json(await createPartOrder(routeParam(request, 'orderId'), request.body))
}

export async function putDelivery(request: Request, response: Response) {
  const { dodaciList } = deliverySchema.parse(request.body)
  response.json(await confirmDelivery(routeParam(request, 'id'), dodaciList))
}

export async function putIssue(request: Request, response: Response) {
  response.json(await issuePart(routeParam(request, 'id')))
}
