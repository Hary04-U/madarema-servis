import type { Request, Response } from 'express'
import { z } from 'zod'
import { recordDiagnostic, addWorkItem, finishRepair } from './diagnostics.service'
import { routeParam } from '../../utils/route-param'

const diagnosticSchema = z.object({ popis: z.string().min(3), mechanik: z.string().min(2) })

export async function postDiagnostic(request: Request, response: Response) {
  const { popis, mechanik } = diagnosticSchema.parse(request.body)
  response.json(await recordDiagnostic(routeParam(request, 'orderId'), popis, mechanik))
}

export async function postWorkItem(request: Request, response: Response) {
  response.status(201).json(await addWorkItem(routeParam(request, 'orderId'), request.body))
}

export async function postFinishRepair(request: Request, response: Response) {
  const { mechanik } = diagnosticSchema.pick({ mechanik: true }).parse(request.body)
  response.json(await finishRepair(routeParam(request, 'orderId'), mechanik))
}
