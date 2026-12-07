import { prisma } from '../../config/prisma'
import { AppError } from '../../../../shared/src/error/app-error'
import { qualityCheckSchema } from '../../../../shared/src/validations/work-order'

export async function completeQualityCheck(orderId: string, input: unknown) {
  const data = qualityCheckSchema.parse(input)
  const order = await prisma.zakazka.findUnique({ where: { id: orderId }, include: { polozky: true } })
  if (!order) throw new AppError('Zakázka nebyla nalezena.', 404)
  if (order.stav !== 'CEKA_NA_KONTROLU') throw new AppError('Zakázka momentálně nečeká na kontrolu.', 409)

  const total = order.polozky.reduce((sum, item) => sum + item.mnozstvi * item.cena, 0)
  const result = await prisma.$transaction(async (transaction) => {
    const check = await transaction.kontrolaKvality.create({
      data: {
        zakazkaId: orderId,
        kontrolor: data.kontrolor,
        vysledek: data.vysledek,
        checklist: JSON.stringify(data.checklist),
        ...(data.poznamka !== undefined ? { poznamka: data.poznamka } : {}),
      },
    })
    const updatedOrder = await transaction.zakazka.update({
      where: { id: orderId },
      data: {
        stav: data.vysledek === 'V_PORADKU' ? 'CEKA_NA_VYZVEDNUTI' : 'K_DOPRACOVANI',
        kontrolaAt: new Date(),
        audit: {
          create: {
            udalost: data.vysledek === 'V_PORADKU' ? 'KONTROLA_OK' : 'VRACENO_K_DOPRACOVANI',
            detail: data.poznamka || `Checklist: ${data.checklist.join(', ')}`,
            provedl: data.kontrolor,
          },
        },
      },
    })
    const invoice = data.vysledek === 'V_PORADKU'
      ? await transaction.faktura.create({
        data: {
          zakazkaId: orderId,
          cisloDokladu: `FA-${new Date().getFullYear()}-${order.id.slice(-8).toUpperCase()}`,
          bezDph: total,
          sDph: Math.round(total * 1.21),
        },
      })
      : null
    return { check, order: updatedOrder, invoice }
  })
  return result
}
