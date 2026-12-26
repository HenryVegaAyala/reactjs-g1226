import { z } from 'zod'

export const ROLES = ['admin', 'editor', 'lector'] as const

export const usuarioSchema = z.object({
  nombre: z.string().trim().min(3, 'El nombre debe tener al menos 3 caracteres').max(80, 'El nombre no puede superar 80 caracteres'),
  email: z.string().trim().toLowerCase().pipe(z.email('Ingresa un email válido')),
  rol: z.enum(ROLES, 'Selecciona un rol'),
})

export type UsuarioInput = z.input<typeof usuarioSchema>
export type Rol = (typeof ROLES)[number]

export type Usuario = {
  id: string
  nombre: string
  email: string
  rol: Rol
  activo: boolean
  creadoEn: string
}
