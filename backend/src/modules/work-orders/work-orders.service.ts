import { prisma } from "../../config/prisma";
import { intakeSchema } from "../../../../shared/src/validations/work-order";
import { triage } from "../dmn/dmn.service";

export async function listWorkOrders() {
  return await prisma.zakazka.findMany({
    include: {
      zakaznik: true,
      vozidlo: true,
      viceprace: { orderBy: { createdAt: "desc" } },
      objednavky: { orderBy: { createdAt: "desc" } },
      polozky: true,
      faktura: true,
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function createWorkOrder(input: unknown) {
  const data = intakeSchema.parse(input);
  const customer = await prisma.zakaznik.create({
    data: {
      jmeno: data.jmeno,
      prijmeni: data.prijmeni,
      telefon: data.telefon,
      email: data.email || null,
    },
  });
  const vehicle = await prisma.vozidlo.upsert({
    where: { vin: data.vin },
    create: {
      vin: data.vin,
      spz: data.spz,
      znacka: data.znacka,
      model: data.model,
    },
    update: { spz: data.spz, znacka: data.znacka, model: data.model },
  });
  const decision = triage(data.typPozadavku, true);
  const orderNumber = `ZK-${new Date().getFullYear()}-${Date.now()}`;

  return prisma.zakazka.create({
    data: {
      cislo: orderNumber,
      zakaznikId: customer.id,
      vozidloId: vehicle.id,
      popisZavady: data.popisZavady,
      limitVicepraci: data.limitVicepraci,
      souhlasSms: data.souhlasSms,
      podpis: data.podpis,
      typPozadavku: data.typPozadavku,
      predobjednatDily: decision.preOrderParts,
      kontrolorRole: decision.qualityRole,
      stav: "PRIJATO",
      prijatoAt: new Date(),
      ...(decision.preOrderParts
        ? {
            objednavky: {
              create: {
                kodDilu: "SERVIS-SET",
                nazev: "Servisní sada dle VIN",
                typ: "PREDOBJEDNAVKA",
              },
            },
          }
        : {}),
      audit: {
        create: {
          udalost: "PŘÍJEM",
          detail: "Zakázka přijata a digitálně podepsána.",
          provedl: "Servisní technik",
        },
      },
    },
    include: {
      zakaznik: true,
      vozidlo: true,
      viceprace: true,
      objednavky: true,
      polozky: true,
      faktura: true,
    },
  });
}
