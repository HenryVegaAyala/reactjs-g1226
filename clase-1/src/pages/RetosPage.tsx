import {useState} from "react";
import {CursoCard, useCursos} from "../features/cursos";

export function RetosPage() {
    const cursos = useCursos()
    const [seleccionadoId, setSeleccionadoId] = useState<number | null>(null)

    if (cursos.status === 'loading') return <p>Cargando cursos…</p>
    // if (cursos.status === 'error') return <p role="alert">No se pudieron cargar los cursos.</p>

    // Aquí TypeScript ya sabe que status es 'success' y que data existe
    const seleccionado = cursos.data.find(curso => curso.id === seleccionadoId)

    return (
        <>
            {seleccionado && <p>Curso elegido: {seleccionado.titulo}</p>}
            {cursos.data.map(curso => (
                <CursoCard key={curso.id} curso={curso} onSeleccionar={setSeleccionadoId}/>
            ))}
        </>
    )
}
