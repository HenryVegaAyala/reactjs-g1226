import { CURSOS_INICIALES } from "@/features/cursos/data.ts";
import type { Curso, CursoFormValues } from "@/features/cursos/type.ts";
import { ApiError } from "@/shared/api/http.ts";

// API simulada: los datos viven en memoria y se reinician al recargar el navegador
let cursos: Curso[] = [...CURSOS_INICIALES];

const esperar = () => new Promise((resolver) => setTimeout(resolver, 400));

function exigirCurso(id: string) {
    if (!cursos.some((c) => c.id === id)) throw new ApiError("No se encontró el curso", 404);
}

export async function listarMisCursos(): Promise<Curso[]> {
    await esperar();
    return [...cursos];
}

export async function crearCurso(values: CursoFormValues): Promise<Curso> {
    await esperar();
    const nuevo: Curso = { ...values, id: crypto.randomUUID(), favorito: false };
    cursos = [nuevo, ...cursos];
    return nuevo;
}

export async function actualizarCurso({
    id,
    cambios,
}: {
    id: string;
    cambios: Partial<Omit<Curso, "id">>;
}): Promise<void> {
    await esperar();
    exigirCurso(id);
    cursos = cursos.map((c) => (c.id === id ? { ...c, ...cambios } : c));
}

export async function eliminarCurso(id: string): Promise<void> {
    await esperar();
    exigirCurso(id);
    cursos = cursos.filter((c) => c.id !== id);
}
