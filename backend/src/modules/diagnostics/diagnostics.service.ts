import { prisma } from '../../config/prisma'
import { AppError } from '../../../../shared/src/error/app-error'
import { workReportSchema } from '../../../../shared/src/validations/work-order'

export async function recordDiagnostic(orderId: string, description: string, mechanic: string) {
  const order = await prisma.zakazka.findUnique({ where: { id: orderId } })
  if (!order) throw new AppError('Zakázka nebyla nalezena.', 404)

  return prisma.zakazka.update({
    where: { id: orderId },
    data: {
      popisZavady: `${order.popisZavady}\nDiagnostika: ${description}`,
      stav: 'OPRAVA_PROBIHA',
      diagnostikaAt: new Date(),
      audit: { create: { udalost: 'DIAGNOSTIKA', detail: description, provedl: mechanic } },
    },
  })
}

export async function addWorkItem(orderId: string, input: unknown) {
  const order = await prisma.zakazka.findUnique({ where: { id: orderId } })
  if (!order) throw new AppError('Zakázka nebyla nalezena.', 404)
  const data = workReportSchema.parse(input)

  return prisma.polozkaZakazky.create({
    data: { zakazkaId: orderId, ...data },
  })
}

export async function finishRepair(orderId: string, mechanic: string) {
  const order = await prisma.zakazka.findUnique({ where: { id: orderId }, include: { viceprace: true } })
  if (!order) throw new AppError('Zakázka nebyla nalezena.', 404)
  if (order.viceprace.some((extra) => extra.stavSchvaleni === 'CEKA' || extra.stavSchvaleni === 'CEKA_NA_TELEFON')) {
    throw new AppError('Před kontrolou je nutné dokončit schválení všech víceprací.', 409)
  }
  return prisma.zakazka.update({
    where: { id: orderId },
    data: {
      stav: 'CEKA_NA_KONTROLU',
      opravaDokoncenaAt: new Date(),
      audit: { create: { udalost: 'ODESLANO_KE_KONTROLE', detail: 'Oprava dokončena, čeká na výstupní kontrolu.', provedl: mechanic } },
    },
  })
}
