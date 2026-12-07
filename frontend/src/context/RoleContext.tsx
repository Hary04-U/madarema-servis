import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

export type ActiveRole = 'TECHNIK' | 'SKLADNIK' | 'MECHANIK' | 'KONTROLOR' | 'ZAKAZNIK'

const RoleContext = createContext<{
  role: ActiveRole
  setRole: (role: ActiveRole) => void
} | null>(null)

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<ActiveRole>('TECHNIK')
  const value = useMemo(() => ({ role, setRole }), [role])
  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>
}

export function useActiveRole() {
  const context = useContext(RoleContext)
  if (!context) throw new Error('useActiveRole must be used inside RoleProvider.')
  return context
}
