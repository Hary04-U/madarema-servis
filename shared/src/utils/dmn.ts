import type { ApprovalMethod, Role } from '../prisma/enums'

export const Triaz_zakazky = [
  { pravidlo: 'Pravidelný servis s dostupnými díly', predobjednatDily: true, kontrolorRole: 'KONTROLOR_MECHANIK' },
  { pravidlo: 'Složitá oprava', predobjednatDily: false, kontrolorRole: 'VEDOUCI_DILNY' },
  { pravidlo: 'Ostatní zakázky', predobjednatDily: false, kontrolorRole: 'KONTROLOR_MECHANIK' },
] as const

export const Zpusob_schvaleni = [
  { pravidlo: 'Nekritická vícepráce v limitu', metoda: 'AUTOMATICKY' },
  { pravidlo: 'Nekritická vícepráce nad limit se souhlasem SMS', metoda: 'SMS' },
  { pravidlo: 'Kritická závada nebo zákaz bez SMS souhlasu', metoda: 'TELEFON' },
] as const

export function triage(requestType: string, partsFound: boolean): { preOrderParts: boolean; qualityRole: Role } {
  return {
    preOrderParts: requestType.toLowerCase().includes('servis') && partsFound,
    qualityRole: requestType.toLowerCase().includes('složit') ? 'VEDOUCI_DILNY' : 'KONTROLOR_MECHANIK',
  }
}

export function approvalMethod(cost: number, limit: number, critical: boolean, smsAllowed: boolean): ApprovalMethod {
  if (!critical && cost <= limit) return 'AUTOMATICKY'
  return smsAllowed && !critical ? 'SMS' : 'TELEFON'
}
