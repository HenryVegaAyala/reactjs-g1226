import { Empty, Flex, Typography } from 'antd'
import { useTareas } from '../context/TareasContext'
import { TareaItem } from './TareaItem'

export function ListaTareas() {
  const { tareas } = useTareas()

  if (tareas.length === 0) {
    return <Empty description="No hay tareas todavía" />
  }

  const pendientes = tareas.filter((t) => !t.completada).length

  return (
    <Flex vertical gap="small">
      <Typography.Text type="secondary">
        {pendientes} pendiente{pendientes === 1 ? '' : 's'} de {tareas.length}
      </Typography.Text>

      <Flex
        vertical
        gap="small"
        component="ul"
        aria-label="Lista de tareas"
        style={{ listStyle: 'none', padding: 0, margin: 0 }}
      >
        {tareas.map((tarea) => (
          <TareaItem key={tarea.id} tarea={tarea} />
        ))}
      </Flex>
    </Flex>
  )
}
