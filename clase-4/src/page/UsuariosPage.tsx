import { Divider, Typography } from 'antd'
import { FormularioUsuario, ListaUsuarios } from '@/features/usuarios'

// Sin Provider: el estado vive en el store de zustand (useUsuariosStore).
export function UsuariosPage() {
  return (
    <>
      <Typography.Title level={3}>Usuarios</Typography.Title>
      <FormularioUsuario />
      <Divider />
      <ListaUsuarios />
    </>
  )
}
