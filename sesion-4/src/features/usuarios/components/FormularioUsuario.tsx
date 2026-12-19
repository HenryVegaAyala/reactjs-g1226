import { useEffect } from 'react'
import { App, Button, Form, Input, Select, Space } from 'antd'
import { reglaZod } from '@/shared/utils/reglaZod'
import { ROLES, usuarioSchema, type UsuarioInput } from '../model/usuario'
import { useUsuarioEnEdicion, useUsuariosStore } from '../store/usuariosStore'

const opcionesRol = ROLES.map((rol) => ({ value: rol, label: rol[0].toUpperCase() + rol.slice(1) }))

export function FormularioUsuario() {
  const [form] = Form.useForm<UsuarioInput>()
  const { message } = App.useApp()

  // Cada selector se suscribe solo a lo que usa: las acciones nunca cambian, así que no provocan renders.
  const guardarUsuario = useUsuariosStore((s) => s.guardarUsuario)
  const cancelarEdicion = useUsuariosStore((s) => s.cancelarEdicion)
  const usuarioEnEdicion = useUsuarioEnEdicion()
  const editando = usuarioEnEdicion !== null

  useEffect(() => {
    if (usuarioEnEdicion) {
      form.setFieldsValue({
        nombre: usuarioEnEdicion.nombre,
        email: usuarioEnEdicion.email,
        rol: usuarioEnEdicion.rol,
      })
    } else {
      form.resetFields()
    }
  }, [usuarioEnEdicion, form])

  const onFinish = (values: UsuarioInput) => {
    try {
      guardarUsuario(values)
    } catch (error) {
      // p. ej. email duplicado: se muestra en el campo
      form.setFields([{ name: 'email', errors: [(error as Error).message] }])
      return
    }
    message.success(editando ? 'Usuario actualizado' : 'Usuario creado')
    form.resetFields()
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      aria-label={editando ? 'Editar usuario' : 'Nuevo usuario'}
      requiredMark={false}
      initialValues={{ rol: 'lector' }}
    >
      <Form.Item label="Nombre" name="nombre" rules={[reglaZod(usuarioSchema.shape.nombre)]}>
        <Input placeholder="Nombre completo" maxLength={80} />
      </Form.Item>

      <Form.Item label="Email" name="email" rules={[reglaZod(usuarioSchema.shape.email)]}>
        <Input type="email" placeholder="persona@ejemplo.com" />
      </Form.Item>

      <Form.Item label="Rol" name="roles" rules={[reglaZod(usuarioSchema.shape.rol)]}>
        <Select options={opcionesRol} />
      </Form.Item>

      <Space>
        <Button type="primary" htmlType="submit">
          {editando ? 'Guardar cambios' : 'Agregar usuario'}
        </Button>
        {editando && <Button onClick={cancelarEdicion}>Cancelar</Button>}
      </Space>
    </Form>
  )
}
