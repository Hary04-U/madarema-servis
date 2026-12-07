export const orderStatuses = [
  'REZERVOVANO',
  'PRIJATO',
  'CEKA_NA_DIAGNOSTIKU',
  'CEKA_NA_SCHVALENI',
  'CEKA_NA_DILY',
  'OPRAVA_PROBIHA',
  'CEKA_NA_KONTROLU',
  'K_DOPRACOVANI',
  'CEKA_NA_VYZVEDNUTI',
  'DOKONCENO',
] as const

export const approvalMethods = ['AUTOMATICKY', 'SMS', 'TELEFON'] as const
export const approvalStatuses = ['CEKA', 'SCHVALENO', 'ZAMITNUTO', 'CEKA_NA_TELEFON'] as const
export const roles = ['TECHNIK', 'SKLADNIK', 'MECHANIK', 'KONTROLOR_MECHANIK', 'VEDOUCI_DILNY'] as const

export type OrderStatus = (typeof orderStatuses)[number]
export type ApprovalMethod = (typeof approvalMethods)[number]
export type ApprovalStatus = (typeof approvalStatuses)[number]
export type Role = (typeof roles)[number]
