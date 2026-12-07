import type { ApprovalMethod, ApprovalStatus, OrderStatus, Role } from '../prisma/enums'

export interface WorkOrder {
  id: string
  cislo: string
  popisZavady: string
  limitVicepraci: number
  souhlasSms: boolean
  stav: OrderStatus
  kontrolorRole: Role
  prijatoAt: string | null
  createdAt: string
  zakaznik: { jmeno: string; prijmeni: string; telefon: string }
  vozidlo: { vin: string; spz: string; znacka: string; model: string }
  viceprace: ExtraWork[]
  objednavky: PartOrder[]
  polozky: WorkItem[]
  faktura: Invoice | null
}

export interface ExtraWork {
  id: string
  popis: string
  odhadovanaCena: number
  kriticka: boolean
  fotografie: string | null
  zpusob: ApprovalMethod
  stavSchvaleni: ApprovalStatus
  odeslanoAt: string | null
  rozhodnutoAt: string | null
}

export interface PartOrder {
  id: string
  kodDilu: string
  nazev: string
  mnozstvi: number
  typ: 'PREDOBJEDNAVKA' | 'EXPRES'
  stav: 'OBJEDNANO' | 'DODANO' | 'VYDANO'
  cisloDodacihoListu: string | null
}

export interface WorkItem {
  id: string
  typ: 'PRACE' | 'MATERIAL'
  nazev: string
  mnozstvi: number
  cena: number
  mechanik: string
}

export interface Invoice {
  cisloDokladu: string
  bezDph: number
  sDph: number
  stavUhrady: 'NEUHRAZENO' | 'UHRAZENO'
}
