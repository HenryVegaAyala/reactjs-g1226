import { Divider, Typography } from 'antd'
import { FormularioTarea, ListaTareas, TareasProvider } from '@/features/tareas'

export function TareasPage() {
  return (
    <TareasProvider>
      <Typography.Title level={3}>Tareas</Typography.Title>
      <FormularioTarea />
      <Divider />
      <ListaTareas />
    </TareasProvider>
  )
}
