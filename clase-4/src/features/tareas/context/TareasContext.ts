import { createContext, use } from 'react'
import type { Tarea, TareaInput } from '../model/tarea'

export type TareasContextValue = {
  tareas: Tarea[] // Lista de objets
  tareaEnEdicion: Tarea | null
  crearTarea: (input: TareaInput) => Tarea
  actualizarTarea: (id: string, input: TareaInput) => void
  eliminarTarea: (id: string) => void
  alternarTarea: (id: string) => void
  iniciarEdicion: (id: string) => void
  cancelarEdicion: () => void
  /** Crea o actualiza según haya una tarea en edición. Útil como onFinish del formulario. */
  guardarTarea: (input: TareaInput) => void
}

export const TareasContext = createContext<TareasContextValue | null>(null)

export function useTareas() {
  const ctx = use(TareasContext)
  if (!ctx) {
    throw new Error('useTareas debe usarse dentro de <TareasProvider>')
  }
  return ctx
}
