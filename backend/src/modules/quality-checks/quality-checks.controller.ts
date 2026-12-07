import type { Request, Response } from 'express'
import { completeQualityCheck } from './quality-checks.service'
import { routeParam } from '../../utils/route-param'

export async function postQualityCheck(request: Request, response: Response) {
  response.json(await completeQualityCheck(routeParam(request, 'orderId'), request.body))
}
