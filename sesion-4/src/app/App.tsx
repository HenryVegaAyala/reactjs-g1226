import { useState } from 'react'
import { Typography } from 'antd'
import { AppLayout } from '../shared/components/AppLayout'
import { TareasPage } from '../page/TareasPage'

const titles: Record<string, string> = {
  dashboard: 'Dashboard',
  tasks: 'Tareas',
  users: 'Usuarios',
  settings: 'Configuración',
}

export default function App() {
  const [page, setPage] = useState('dashboard')

  return (
    <AppLayout selectedKey={page} onNavigate={setPage}>
      {page === 'tasks' ? (
        <TareasPage />
      ) : (
        <>
          <Typography.Title level={3}>{titles[page]}</Typography.Title>
          <Typography.Paragraph>Contenido de la sección «{titles[page]}».</Typography.Paragraph>
        </>
      )}
    </AppLayout>
  )
}
