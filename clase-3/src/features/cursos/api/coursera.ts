import type { CursoRemoto } from "@/features/cursos/type.ts";
import { ApiError, http } from "@/shared/api/http.ts";

export interface PaginaCursos {
    cursos: CursoRemoto[];
    total: number;
}

interface Consulta {
    inicio?: number;
    limite?: number;
    signal?: AbortSignal;
}

/** Forma en la que la API de Coursera devuelve cada curso. */
interface CursoApi {
    id: string;
    name: string;
    slug: string;
    description?: string;
    photoUrl?: string;
    workload?: string;
    primaryLanguages?: string[];
}

interface RespuestaCursos {
    elements: CursoApi[];
    paging?: { total?: number };
}

// Sin `fields` la API solo devuelve id, slug y name
const CAMPOS = "description,photoUrl,workload,primaryLanguages";

function aCursoRemoto(curso: CursoApi): CursoRemoto {
    return {
        id: curso.id,
        titulo: curso.name,
        slug: curso.slug,
        descripcion: curso.description ?? "",
        imagen: curso.photoUrl,
        carga: curso.workload || "No indicada",
        idiomas: curso.primaryLanguages ?? [],
    };
}

export async function listarCursos({ inicio = 0, limite = 12, signal }: Consulta): Promise<PaginaCursos> {
    const { data } = await http.get<RespuestaCursos>("/api/courses.v1", {
        params: { start: inicio, limit: limite, fields: CAMPOS },
        signal,
    });

    return {
        cursos: data.elements.map(aCursoRemoto),
        total: data.paging?.total ?? data.elements.length,
    };
}

export async function obtenerCurso(id: string, signal?: AbortSignal): Promise<CursoRemoto> {
    const { data } = await http.get<RespuestaCursos>(`/api/courses.v1/${id}`, {
        params: { fields: CAMPOS },
        signal,
    });
    const curso = data.elements[0];
    if (!curso) throw new ApiError("No se encontró el recurso", 404);
    return aCursoRemoto(curso);
}
