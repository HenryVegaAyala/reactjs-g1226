import { useMemo, useState, type ReactNode } from 'react'
import { tareaSchema, type Tarea, type TareaInput } from '../model/tarea'
import { TareasContext, type TareasContextValue } from './TareasContext'

type TareasProviderProps = {
  children: ReactNode
  tareasIniciales?: Tarea[]
}

export function TareasProvider({ children, tareasIniciales = [] }: TareasProviderProps) {
  const [tareas, setTareas] = useState<Tarea[]>(tareasIniciales)
  /** id de la tarea que se está editando; null = modo "crear" */
  const [editandoId, setEditandoId] = useState<string | null>(null)

  const value = useMemo<TareasContextValue>(() => {
    const crearTarea = (input: TareaInput) => {
      const data = tareaSchema.parse(input)
      const tarea: Tarea = {
        id: crypto.randomUUID(),
        titulo: data.titulo,
        descripcion: data.descripcion,
        completada: false,
        creadaEn: new Date().toISOString(),
      }
      setTareas((prev) => [tarea, ...prev])
      return tarea
    }

    const actualizarTarea = (id: string, input: TareaInput) => {
      const data = tareaSchema.parse(input)
      setTareas((prev) => prev.map((t) => (t.id === id ? { ...t, ...data } : t)))
      setEditandoId(null)
    }

    const eliminarTarea = (id: string) => {
      setTareas((prev) => prev.filter((t) => t.id !== id))
      setEditandoId((actual) => (actual === id ? null : actual))
    }

    const alternarTarea = (id: string) => {
      setTareas((prev) => prev.map((t) => (t.id === id ? { ...t, completada: !t.completada } : t)))
    }

    return {
      tareas,
      tareaEnEdicion: tareas.find((t) => t.id === editandoId) ?? null,
      crearTarea,
      actualizarTarea,
      eliminarTarea,
      alternarTarea,
      iniciarEdicion: (id) => setEditandoId(id),
      cancelarEdicion: () => setEditandoId(null),
      guardarTarea: (input) => {
        if (editandoId) actualizarTarea(editandoId, input)
        else crearTarea(input)
      },
    }
  }, [tareas, editandoId])

  return <TareasContext value={value}>{children}</TareasContext>
}
