import { formatHoras } from '../../../shared/lib/formatHoras'
import { Button } from '../../../shared/ui/Button'
import type { Curso } from '../types/curso'

type CursoItemProps = {
  curso: Curso // datos: bajan del padre
  seleccionado: boolean
  onSeleccionar: (id: number) => void // callback: avisa al padre
}

// Las props son de solo lectura: el hijo no las modifica.
export function CursoItem({ curso, seleccionado, onSeleccionar }: CursoItemProps) {
  return (
    // El clic del botón (también con teclado) sube hasta el <li>.
    <li className="curso-item" onClick={() => onSeleccionar(curso.id)}>
      <h2>{curso.titulo}</h2>
      <p>{curso.descripcion}</p>
      <p>{formatHoras(curso.horas)}</p>
      <Button type="button" variant={seleccionado ? 'secondary' : 'primary'} aria-pressed={seleccionado}>
        {seleccionado ? 'Seleccionado' : 'Seleccionar'}
      </Button>
    </li>
  )
}
