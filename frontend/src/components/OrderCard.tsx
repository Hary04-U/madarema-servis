import type { WorkOrder } from '../../../shared/src/types'
import { StatusBadge } from './StatusBadge'

export function OrderCard({ order, selected, onClick }: { order: WorkOrder; selected: boolean; onClick: () => void }) {
  const waiting = order.viceprace.some((item) => item.stavSchvaleni === 'CEKA' || item.stavSchvaleni === 'CEKA_NA_TELEFON')

  return (
    <button className={`order-card ${selected ? 'selected' : ''}`} onClick={onClick}>
      <div className="order-card-top">
        <span className="order-number">{order.cislo}</span>
        <StatusBadge status={order.stav} />
      </div>
      <strong className="vehicle-name">{order.vozidlo.znacka} {order.vozidlo.model}</strong>
      <div className="order-meta">{order.vozidlo.spz}<span>·</span>{order.zakaznik.jmeno} {order.zakaznik.prijmeni}</div>
      <div className="order-card-bottom">
        <span>{order.popisZavady.split('\n')[0]}</span>
        {waiting && <span className="alert-pill">Pozornost</span>}
      </div>
    </button>
  )
}
