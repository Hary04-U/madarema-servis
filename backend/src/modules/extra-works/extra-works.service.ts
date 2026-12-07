import { prisma } from '../../config/prisma'
import { AppError } from '../../../../shared/src/error/app-error'
import { extraWorkSchema } from '../../../../shared/src/validations/work-order'
import { approvalMethod } from '../dmn/dmn.service'

async function getExtraWork(id: string) {
  const extra = await prisma.viceprace.findUnique({ where: { id }, include: { zakazka: true } })
  if (!extra) throw new AppError('Vícepráce nebyla nalezena.', 404)
  return extra
}

export async function createExtraWork(orderId: string, input: unknown) {
  const order = await prisma.zakazka.findUnique({ where: { id: orderId } })
  if (!order) throw new AppError('Zakázka nebyla nalezena.', 404)
  const data = extraWorkSchema.parse(input)
  const method = approvalMethod(data.odhadovanaCena, order.limitVicepraci, data.kriticka, order.souhlasSms)
  const autoApproved = method === 'AUTOMATICKY'
  const phoneRequired = method === 'TELEFON'

  const extra = await prisma.viceprace.create({
    data: {
      zakazkaId: orderId,
      ...data,
      fotografie: data.fotografie ?? null,
      zpusob: method,
      stavSchvaleni: autoApproved ? 'SCHVALENO' : phoneRequired ? 'CEKA_NA_TELEFON' : 'CEKA',
      odeslanoAt: method === 'SMS' ? new Date() : null,
      rozhodnutoAt: autoApproved ? new Date() : null,
      schvalil: autoApproved ? 'Limit zakázky' : null,
    },
  })

  await prisma.$transaction([
    prisma.zakazka.update({
      where: { id: orderId },
      data: {
        stav: autoApproved ? 'OPRAVA_PROBIHA' : 'CEKA_NA_SCHVALENI',
        audit: {
          create: {
            udalost: autoApproved ? 'VICEPRACE_LIMIT' : method === 'SMS' ? 'SMS_ODESLANA' : 'UKOL_ZAVOLAT',
            detail: `${data.popis} — ${data.odhadovanaCena} Kč (${method}).`,
            provedl: autoApproved ? 'Limit zakázky' : 'Systém',
          },
        },
      },
    }),
    ...(autoApproved ? [prisma.polozkaZakazky.create({
      data: { zakazkaId: orderId, typ: 'PRACE', nazev: data.popis, mnozstvi: 1, cena: data.odhadovanaCena, mechanik: 'Mechanik' },
    })] : []),
  ])
  return extra
}

export async function decideExtraWork(id: string, decision: 'SCHVALENO' | 'ZAMITNUTO', by: string, note?: string) {
  const extra = await getExtraWork(id)
  if (extra.stavSchvaleni !== 'CEKA' && extra.stavSchvaleni !== 'CEKA_NA_TELEFON') {
    throw new AppError('Tato vícepráce již byla rozhodnuta.', 409)
  }

  const updated = await prisma.viceprace.update({
    where: { id },
    data: { stavSchvaleni: decision, rozhodnutoAt: new Date(), schvalil: by, ...(note !== undefined ? { poznamka: note } : {}) },
  })
  await prisma.$transaction([
    prisma.zakazka.update({
      where: { id: extra.zakazkaId },
      data: {
        stav: 'OPRAVA_PROBIHA',
        audit: { create: { udalost: decision, detail: `${extra.popis}: ${note || decision}.`, provedl: by } },
      },
    }),
    ...(decision === 'SCHVALENO' ? [prisma.polozkaZakazky.create({
      data: { zakazkaId: extra.zakazkaId, typ: 'PRACE', nazev: extra.popis, mnozstvi: 1, cena: extra.odhadovanaCena, mechanik: 'Mechanik' },
    })] : []),
  ])
  return updated
}

export async function escalateExtraWork(id: string) {
  const extra = await getExtraWork(id)
  if (extra.stavSchvaleni !== 'CEKA') throw new AppError('Vícepráce nečeká na SMS schválení.', 409)
  const updated = await prisma.viceprace.update({
    where: { id },
    data: { stavSchvaleni: 'CEKA_NA_TELEFON', zpusob: 'TELEFON', rozhodnutoAt: new Date(), schvalil: 'Systém – eskalace' },
  })
  await prisma.zakazka.update({
    where: { id: extra.zakazkaId },
    data: { audit: { create: { udalost: 'UKOL_ZAVOLAT', detail: `Po 30 minutách bez odpovědi zavolat zákazníkovi: ${extra.popis}.`, provedl: 'Systém' } } },
  })
  return updated
}
