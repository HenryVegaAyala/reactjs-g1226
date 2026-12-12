import { keepPreviousData, queryOptions } from "@tanstack/react-query";

import { listarCursos, obtenerCurso } from "@/features/cursos/api/coursera.ts";
import { listarMisCursos } from "@/features/cursos/api/cursosLocal.ts";

export const POR_PAGINA = 8;

export const cursosKeys = {
    todos: ["cursos"] as const,
    lista: (pagina: number) => ["cursos", "Lista", { pagina }] as const,
    detalle: (id: string) => ["cursos", "cursos", { id }] as const,
};

export function cursosQueryOptions(pagina: number) {
    return queryOptions({
        queryKey: cursosKeys.lista(pagina),
        queryFn: ({ signal }) =>
            listarCursos({
                inicio: (pagina - 1) * POR_PAGINA,
                limite: POR_PAGINA,
                signal,
            }),
        placeholderData: keepPreviousData, // al cambiar de página, mantiene el valor anterior en pantalla
    });
}

export function cursoQueryOptions(id: string) {
    return queryOptions({
        queryKey: cursosKeys.detalle(id),
        queryFn: ({ signal }) => obtenerCurso(id, signal),
    });
}

// Clave aparte de `cursosKeys` para que al invalidar no se recargue el catálogo de Coursera
export const misCursosQueryOptions = queryOptions({
    queryKey: ["mis-cursos"],
    queryFn: listarMisCursos,
});
