import { AppLayout } from './layouts/AppLayout'
import { RoleProvider } from './context/RoleContext'
import { Workbench } from './pages/Workbench'

function App() {
  return (
    <RoleProvider>
      <AppLayout>
        <Workbench />
      </AppLayout>
    </RoleProvider>
  )
}

export default App
