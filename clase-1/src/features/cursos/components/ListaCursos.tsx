import { useState } from 'react'
import { useCursos } from '../hooks/useCursos'
import { CursoItem } from './CursoItem'
import { CursoSeleccionado } from './CursoSeleccionado'
import './ListaCursos.css'

export function ListaCursos() {
  const cursos = useCursos()
  // El estado vive en el padre; los hijos solo lo reciben por props.
  const [seleccionadoId, setSeleccionadoId] = useState<number | null>(null)

  if (cursos.status === 'loading') return <p>Cargando cursos…</p>
  if (cursos.status === 'error') return <p role="alert">No se pudieron cargar los cursos.</p>

  function elegir(id: number) {
    setSeleccionadoId(id)
  }

  return (
    <>
      <CursoSeleccionado curso={cursos.data.find((curso) => curso.id === seleccionadoId)} />
      <ul className="lista-cursos">
        {cursos.data.map((curso) => (
          // key estable y única: el id, no el índice.
          <CursoItem
            key={curso.id}
            curso={curso}
            seleccionado={curso.id === seleccionadoId}
            onSeleccionar={elegir}
          />
        ))}
      </ul>
    </>
  )
}
