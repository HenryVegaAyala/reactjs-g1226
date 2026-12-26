import { z } from 'zod'

export const tareaSchema = z.object({
  titulo: z.string().trim().min(3, 'El título debe tener al menos 3 caracteres').max(100, 'El título no puede superar 100 caracteres'),
  descripcion: z.string().trim().max(500, 'La descripción no puede superar 500 caracteres').optional().default(''),
})

export type TareaInput = z.input<typeof tareaSchema>

export type Tarea = {
  id: string
  titulo: string
  descripcion: string
  completada: boolean
  creadaEn: string
}
