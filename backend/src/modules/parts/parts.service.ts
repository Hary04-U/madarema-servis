import { prisma } from '../../config/prisma'
import { AppError } from '../../../../shared/src/error/app-error'
import { partOrderSchema } from '../../../../shared/src/validations/work-order'

export async function createPartOrder(orderId: string, input: unknown) {
  const order = await prisma.zakazka.findUnique({ where: { id: orderId } })
  if (!order) throw new AppError('Zakázka nebyla nalezena.', 404)
  const data = partOrderSchema.parse(input)
  return prisma.$transaction(async (transaction) => {
    const partOrder = await transaction.dilObjednavka.create({
      data: { zakazkaId: orderId, ...data },
    })
    await transaction.auditZaznam.create({
      data: {
        zakazkaId: orderId,
        udalost: data.typ === 'EXPRES' ? 'EXPRESNI_OBJEDNAVKA' : 'PREDOBJEDNAVKA',
        detail: `${data.nazev} (${data.kodDilu}), množství ${data.mnozstvi}.`,
        provedl: 'Skladník',
      },
    })
    return partOrder
  })
}

export async function confirmDelivery(id: string, deliveryNote: string) {
  const part = await prisma.dilObjednavka.findUnique({ where: { id } })
  if (!part) throw new AppError('Objednávka dílu nebyla nalezena.', 404)
  if (part.stav === 'VYDANO') throw new AppError('Díl již byl vydán mechanikovi.', 409)

  return prisma.dilObjednavka.update({
    where: { id },
    data: {
      stav: 'DODANO',
      cisloDodacihoListu: deliveryNote,
      zakazka: { update: { audit: { create: { udalost: 'DIL_DODAN', detail: `${part.nazev}, dodací list ${deliveryNote}.`, provedl: 'Skladník' } } } },
    },
  })
}

export async function issuePart(id: string) {
  const part = await prisma.dilObjednavka.findUnique({ where: { id } })
  if (!part) throw new AppError('Objednávka dílu nebyla nalezena.', 404)
  if (part.stav !== 'DODANO') throw new AppError('Lze vydat pouze dodaný díl.', 409)
  return prisma.dilObjednavka.update({
    where: { id },
    data: { stav: 'VYDANO', zakazka: { update: { audit: { create: { udalost: 'DIL_VYDAN', detail: `${part.nazev} vydán mechanikovi.`, provedl: 'Skladník' } } } } },
  })
}
