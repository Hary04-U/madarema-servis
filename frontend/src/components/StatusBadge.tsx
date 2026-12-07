import type { OrderStatus } from '../../../shared/src/types'

const labels: Record<OrderStatus, string> = {
  REZERVOVANO: 'Rezervováno',
  PRIJATO: 'Přijato',
  CEKA_NA_DIAGNOSTIKU: 'Diagnostika',
  CEKA_NA_SCHVALENI: 'Čeká na schválení',
  CEKA_NA_DILY: 'Čeká na díly',
  OPRAVA_PROBIHA: 'Oprava probíhá',
  CEKA_NA_KONTROLU: 'Čeká na kontrolu',
  K_DOPRACOVANI: 'K dopracování',
  CEKA_NA_VYZVEDNUTI: 'K vyzvednutí',
  DOKONCENO: 'Dokončeno',
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{labels[status]}</span>
}
