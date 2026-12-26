import { App, Button, Empty, Flex, Popconfirm, Switch, Table, Tag, Tooltip, Typography, type TableProps } from 'antd'
import { DeleteOutlined, EditOutlined } from '@ant-design/icons'
import type { Rol, Usuario } from '../model/usuario'
import { useUsuariosStore } from '../store/usuariosStore'

const colorRol: Record<Rol, string> = { admin: 'red', editor: 'blue', lector: 'default' }

export function ListaUsuarios() {
  const { message } = App.useApp()
  const usuarios = useUsuariosStore((s) => s.usuarios)
  const editandoId = useUsuariosStore((s) => s.editandoId)
  const iniciarEdicion = useUsuariosStore((s) => s.iniciarEdicion)
  const eliminarUsuario = useUsuariosStore((s) => s.eliminarUsuario)
  const alternarActivo = useUsuariosStore((s) => s.alternarActivo)

  if (usuarios.length === 0) {
    return <Empty description="No hay usuarios todavía" />
  }

  const activos = usuarios.filter((u) => u.activo).length

  const columnas: TableProps<Usuario>['columns'] = [
    { title: 'Nombre', dataIndex: 'nombre', sorter: (a, b) => a.nombre.localeCompare(b.nombre) },
    { title: 'Email', dataIndex: 'email' },
    {
      title: 'Rol',
      dataIndex: 'rol',
      render: (rol: Rol) => <Tag color={colorRol[rol]}>{rol}</Tag>,
    },
    {
      title: 'Activo',
      dataIndex: 'activo',
      render: (activo: boolean, usuario) => (
        <Switch
          checked={activo}
          onChange={() => alternarActivo(usuario.id)}
          aria-label={`${activo ? 'Desactivar' : 'Activar'} a «${usuario.nombre}»`}
        />
      ),
    },
    {
      title: 'Acciones',
      key: 'acciones',
      render: (_, usuario) => (
        <Flex gap="small">
          <Tooltip title="Editar">
            <Button
              icon={<EditOutlined />}
              onClick={() => iniciarEdicion(usuario.id)}
              disabled={editandoId === usuario.id}
              aria-label={`Editar «${usuario.nombre}»`}
            />
          </Tooltip>
          <Popconfirm
            title="¿Eliminar este usuario?"
            okText="Eliminar"
            cancelText="Cancelar"
            okButtonProps={{ danger: true }}
            onConfirm={() => {
              eliminarUsuario(usuario.id)
              message.success('Usuario eliminado')
            }}
          >
            <Tooltip title="Eliminar">
              <Button danger icon={<DeleteOutlined />} aria-label={`Eliminar «${usuario.nombre}»`} />
            </Tooltip>
          </Popconfirm>
        </Flex>
      ),
    },
  ]

  return (
    <Flex vertical gap="small">
      <Typography.Text type="secondary">
        {activos} activo{activos === 1 ? '' : 's'} de {usuarios.length}
      </Typography.Text>
      <Table<Usuario>
        rowKey="id"
        columns={columnas}
        dataSource={usuarios}
        pagination={{ pageSize: 10, hideOnSinglePage: true }}
        aria-label="Lista de usuarios"
      />
    </Flex>
  )
}
