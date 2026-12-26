import { App, Button, Card, Checkbox, Flex, Popconfirm, Tooltip, Typography, theme } from 'antd'
import { DeleteOutlined, EditOutlined } from '@ant-design/icons'
import type { Tarea } from '../model/tarea'
import { useTareas } from '../context/TareasContext'

export function TareaItem({ tarea }: { tarea: Tarea }) {
  const { message } = App.useApp()
  const { token } = theme.useToken()
  const { tareaEnEdicion, alternarTarea, iniciarEdicion, eliminarTarea } = useTareas()
  const enEdicion = tareaEnEdicion?.id === tarea.id

  return (
    <li>
      <Card size="small" style={enEdicion ? { borderColor: token.colorPrimary } : undefined}>
        <Flex align="flex-start" gap="middle">
          <Checkbox
            checked={tarea.completada}
            onChange={() => alternarTarea(tarea.id)}
            aria-label={`Marcar «${tarea.titulo}» como ${tarea.completada ? 'pendiente' : 'completada'}`}
          />

          <Flex vertical flex={1} style={{ minWidth: 0 }}>
            <Typography.Text strong delete={tarea.completada}>
              {tarea.titulo}
            </Typography.Text>
            {tarea.descripcion && (
              <Typography.Text type="secondary" delete={tarea.completada}>
                {tarea.descripcion}
              </Typography.Text>
            )}
          </Flex>

          <Flex gap="small">
            <Tooltip title="Editar">
              <Button
                icon={<EditOutlined />}
                onClick={() => iniciarEdicion(tarea.id)}
                disabled={enEdicion}
                aria-label={`Editar «${tarea.titulo}»`}
              />
            </Tooltip>
            <Popconfirm
              title="¿Eliminar esta tarea?"
              okText="Eliminar"
              cancelText="Cancelar"
              okButtonProps={{ danger: true }}
              onConfirm={() => {
                eliminarTarea(tarea.id)
                message.success('Tarea eliminada')
              }}
            >
              <Tooltip title="Eliminar">
                <Button danger icon={<DeleteOutlined />} aria-label={`Eliminar «${tarea.titulo}»`} />
              </Tooltip>
            </Popconfirm>
          </Flex>
        </Flex>
      </Card>
    </li>
  )
}
