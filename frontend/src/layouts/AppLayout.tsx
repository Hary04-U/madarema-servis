import type { ReactNode } from 'react'
import { useActiveRole, type ActiveRole } from '../context/RoleContext'

const roles: { id: ActiveRole; label: string; icon: string }[] = [
  { id: 'TECHNIK', label: 'Servisní technik', icon: 'ST' },
  { id: 'SKLADNIK', label: 'Skladník', icon: 'SK' },
  { id: 'MECHANIK', label: 'Mechanik · tablet', icon: 'ME' },
  { id: 'KONTROLOR', label: 'Kontrolor kvality', icon: 'KQ' },
  { id: 'ZAKAZNIK', label: 'Zákazník · SMS náhled', icon: 'ZK' },
]

export function AppLayout({ children }: { children: ReactNode }) {
  const { role, setRole } = useActiveRole()
  const active = roles.find((item) => item.id === role)!

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/">
          <span className="brand-mark">G</span>
          <span><strong>garáž</strong><small>servisní systém</small></span>
        </a>
        <div className="side-label">PRACOVNÍ PROSTŘEDÍ</div>
        <nav className="side-nav" aria-label="Pracovní prostředí">
          {roles.map((item) => (
            <button key={item.id} className={role === item.id ? 'nav-item active' : 'nav-item'} onClick={() => setRole(item.id)}>
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {role === item.id && <span className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span className="online-dot" />
          <span>Systém v provozu</span>
          <span className="version">DEMO</span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Servis <span>/</span> Provozní přehled</div>
          <div className="user-chip">
            <span className="avatar">{active.icon}</span>
            <span><small>Přihlášená role</small><strong>{active.label}</strong></span>
            <span className="chevron">⌄</span>
          </div>
        </header>
        {children}
      </main>
    </div>
  )
}
