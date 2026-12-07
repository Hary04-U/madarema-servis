import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client'

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error('DATABASE_URL is required to seed demo data.')
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
})

async function main() {
  await prisma.zakazka.deleteMany({
    where: { cislo: { in: ['ZK-2026-041', 'ZK-2026-040', 'ZK-2026-039', 'ZK-2026-038'] } },
  })

  const customers = await Promise.all([
    prisma.zakaznik.upsert({ where: { email: 'tereza@example.cz' }, create: { jmeno: 'Tereza', prijmeni: 'Nováková', telefon: '+420 777 123 456', email: 'tereza@example.cz' }, update: {} }),
    prisma.zakaznik.upsert({ where: { email: 'pavel@example.cz' }, create: { jmeno: 'Pavel', prijmeni: 'Dvořák', telefon: '+420 777 222 333', email: 'pavel@example.cz' }, update: {} }),
    prisma.zakaznik.upsert({ where: { email: 'eva@example.cz' }, create: { jmeno: 'Eva', prijmeni: 'Svobodová', telefon: '+420 777 456 789', email: 'eva@example.cz' }, update: {} }),
  ])
  const vehicles = await Promise.all([
    prisma.vozidlo.upsert({ where: { vin: 'TMBJG7NE5H0123456' }, create: { vin: 'TMBJG7NE5H0123456', spz: '2AB 1234', znacka: 'Škoda', model: 'Octavia', rokVyroby: 2019, stavTachometru: 84200 }, update: {} }),
    prisma.vozidlo.upsert({ where: { vin: 'WVWZZZ1KZBW123456' }, create: { vin: 'WVWZZZ1KZBW123456', spz: '5AZ 9081', znacka: 'Volkswagen', model: 'Golf', rokVyroby: 2017, stavTachometru: 112400 }, update: {} }),
    prisma.vozidlo.upsert({ where: { vin: 'WBA8E9G58GNU12345' }, create: { vin: 'WBA8E9G58GNU12345', spz: '8BC 4567', znacka: 'BMW', model: '3 Series', rokVyroby: 2020, stavTachometru: 61200 }, update: {} }),
  ])

  const accepted = await prisma.zakazka.create({
    data: {
      cislo: 'ZK-2026-041',
      zakaznikId: customers[0]!.id,
      vozidloId: vehicles[0]!.id,
      popisZavady: 'Pravidelný servis, kontrola brzd',
      limitVicepraci: 2000,
      souhlasSms: true,
      podpis: 'T. Nováková',
      typPozadavku: 'Pravidelný servis',
      predobjednatDily: true,
      kontrolorRole: 'KONTROLOR_MECHANIK',
      stav: 'OPRAVA_PROBIHA',
      prijatoAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      diagnostikaAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      objednavky: { create: { kodDilu: 'OIL-5W30', nazev: 'Motorový olej 5W-30', mnozstvi: 5, typ: 'PREDOBJEDNAVKA', stav: 'DODANO', cisloDodacihoListu: 'DL-84291' } },
      polozky: { create: { typ: 'PRACE', nazev: 'Diagnostika a servis', mnozstvi: 1.5, cena: 1800, mechanik: 'Jan Mechanik' } },
      audit: { create: { udalost: 'PŘÍJEM', detail: 'Zakázka přijata a potvrzena podpisem.', provedl: 'Servisní technik' } },
    },
  })

  const approvalOrder = await prisma.zakazka.create({
    data: {
      cislo: 'ZK-2026-040',
      zakaznikId: customers[1]!.id,
      vozidloId: vehicles[1]!.id,
      popisZavady: 'Klepání od přední nápravy',
      limitVicepraci: 1500,
      souhlasSms: true,
      podpis: 'P. Dvořák',
      stav: 'CEKA_NA_SCHVALENI',
      prijatoAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
      viceprace: { create: { popis: 'Výměna předního ramene', odhadovanaCena: 3800, kriticka: true, fotografie: null, zpusob: 'SMS', stavSchvaleni: 'CEKA', odeslanoAt: new Date(Date.now() - 8 * 60 * 1000) } },
      audit: { create: { udalost: 'SMS_ODESLANA', detail: 'Odkaz ke schválení vícepráce odeslán zákazníkovi.', provedl: 'Systém' } },
    },
  })

  const qualityOrder = await prisma.zakazka.create({
    data: {
      cislo: 'ZK-2026-039',
      zakaznikId: customers[2]!.id,
      vozidloId: vehicles[2]!.id,
      popisZavady: 'Výměna oleje a filtru',
      limitVicepraci: 1000,
      souhlasSms: false,
      podpis: 'E. Svobodová',
      stav: 'CEKA_NA_KONTROLU',
      prijatoAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      opravaDokoncenaAt: new Date(Date.now() - 30 * 60 * 1000),
      kontrolorRole: 'VEDOUCI_DILNY',
      polozky: { create: [
        { typ: 'PRACE', nazev: 'Výměna oleje', mnozstvi: 1, cena: 900, mechanik: 'Jan Mechanik' },
        { typ: 'MATERIAL', nazev: 'Olej 5W-30', mnozstvi: 5, cena: 1250, mechanik: 'Jan Mechanik' },
      ] },
      audit: { create: { udalost: 'ODESLANO_KE_KONTROLE', detail: 'Oprava dokončena, čeká na výstupní kontrolu.', provedl: 'Jan Mechanik' } },
    },
  })

  await prisma.zakazka.create({
    data: {
      cislo: 'ZK-2026-038',
      zakaznikId: customers[0]!.id,
      vozidloId: vehicles[0]!.id,
      popisZavady: 'Výměna brzdových destiček',
      limitVicepraci: 2500,
      souhlasSms: true,
      stav: 'CEKA_NA_DILY',
      prijatoAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      kontrolorRole: 'KONTROLOR_MECHANIK',
      objednavky: { create: { kodDilu: 'BRK-PAD-01', nazev: 'Brzdové destičky', mnozstvi: 1, typ: 'EXPRES', stav: 'OBJEDNANO' } },
    },
  })

  console.log(`Demo data seeded: ${accepted.cislo}, ${approvalOrder.cislo}, ${qualityOrder.cislo}`)
}

main()
  .catch((error: unknown) => {
    console.error('Failed to seed demo data:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
