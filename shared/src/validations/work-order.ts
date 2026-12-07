import { z } from 'zod'

export const intakeSchema = z.object({
  jmeno: z.string().min(1),
  prijmeni: z.string().min(1),
  telefon: z.string().min(6),
  email: z.email().optional().or(z.literal('')),
  vin: z.string().min(11).max(17),
  spz: z.string().min(4),
  znacka: z.string().min(1),
  model: z.string().min(1),
  popisZavady: z.string().min(5),
  limitVicepraci: z.number().min(0),
  souhlasSms: z.boolean(),
  typPozadavku: z.string().min(1),
  podpis: z.string().min(2),
})

export const extraWorkSchema = z.object({
  popis: z.string().min(3),
  odhadovanaCena: z.number().positive(),
  kriticka: z.boolean(),
  fotografie: z.string().optional(),
})

export const workReportSchema = z.object({
  nazev: z.string().min(2),
  typ: z.enum(['PRACE', 'MATERIAL']),
  mnozstvi: z.number().positive(),
  cena: z.number().nonnegative(),
  mechanik: z.string().min(2),
})

export const partOrderSchema = z.object({
  kodDilu: z.string().min(2),
  nazev: z.string().min(2),
  mnozstvi: z.number().int().positive(),
  typ: z.enum(['PREDOBJEDNAVKA', 'EXPRES']),
})

export const qualityCheckSchema = z.object({
  vysledek: z.enum(['V_PORADKU', 'VRACENO']),
  checklist: z.array(z.string()),
  poznamka: z.string().optional(),
  kontrolor: z.string().min(2),
})
