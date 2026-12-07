import type { Request, Response } from 'express'
import { z } from 'zod'
import { createExtraWork, decideExtraWork, escalateExtraWork } from './extra-works.service'
import { routeParam } from '../../utils/route-param'

const decisionSchema = z.object({
  decision: z.enum(['SCHVALENO', 'ZAMITNUTO']),
  by: z.string().min(2).default('Zákazník – SMS'),
  note: z.string().optional(),
})

export async function postExtraWork(request: Request, response: Response) {
  response.status(201).json(await createExtraWork(routeParam(request, 'orderId'), request.body))
}

export async function postDecision(request: Request, response: Response) {
  const data = decisionSchema.parse(request.body)
  response.json(await decideExtraWork(routeParam(request, 'id'), data.decision, data.by, data.note))
}

export async function postTimeout(request: Request, response: Response) {
  response.json(await escalateExtraWork(routeParam(request, 'id')))
}
