import { prisma } from '../../config/prisma'
import { AppError } from '../../../../shared/src/error/app-error'

export async function payInvoice(orderId: string) {
  const invoice = await prisma.faktura.findUnique({ where: { zakazkaId: orderId } })
  if (!invoice) throw new AppError('Faktura nebyla nalezena.', 404)
  if (invoice.stavUhrady === 'UHRAZENO') throw new AppError('Faktura již byla uhrazena.', 409)

  return prisma.$transaction([
    prisma.faktura.update({
      where: { id: invoice.id },
      data: { stavUhrady: 'UHRAZENO', uhrazenaAt: new Date() },
    }),
    prisma.zakazka.update({
      where: { id: orderId },
      data: {
        stav: 'DOKONCENO',
        uzavrenoAt: new Date(),
        audit: { create: { udalost: 'PREDANO_VOZIDLO', detail: `Faktura ${invoice.cisloDokladu} uhrazena, vozidlo předáno.`, provedl: 'Servisní technik' } },
      },
    }),
  ])
}
