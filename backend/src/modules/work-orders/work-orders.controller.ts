import type { Request, Response } from "express";
import { createWorkOrder, listWorkOrders } from "./work-orders.service";

export async function getWorkOrders(_request: Request, response: Response) {
  response.json(await listWorkOrders());
}

export async function postWorkOrder(request: Request, response: Response) {
  response.status(201).json(await createWorkOrder(request.body));
}
