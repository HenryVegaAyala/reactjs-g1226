import type { Curso } from '../types/curso'

// Un componente puede devolver null cuando no tiene nada que mostrar.
export function CursoSeleccionado({ curso }: { curso: Curso | undefined }) {
  if (!curso) return null

  return (
    <p className="curso-seleccionado">
      Elegiste: <strong>{curso.titulo}</strong>
    </p>
  )
}
