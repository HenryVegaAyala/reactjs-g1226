import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App } from "antd";

import { actualizarCurso, crearCurso, eliminarCurso } from "@/features/cursos/api/cursosLocal.ts";
import { TablaCrudCursos } from "@/features/cursos/components/TablaCrudCursos.tsx";
import { misCursosQueryOptions } from "@/features/cursos/queries.ts";
import type { Curso, CursoFormValues } from "@/features/cursos/type.ts";
import { EstadoError } from "@/shared/ui/EstadoError.tsx";

export function CrudCursosPage() {
    const { message } = App.useApp();
    const queryClient = useQueryClient();
    const { data = [], error, isPending, refetch } = useQuery(misCursosQueryOptions);

    // Tras cada cambio se invalida la lista y React Query la vuelve a pedir.
    // Al retornar la promesa, la mutación sigue "pending" hasta que la tabla se actualiza.
    const refrescarTabla = () => {
        console.log("Refrescando tabla de cursos...");
        return queryClient.invalidateQueries({ queryKey: misCursosQueryOptions.queryKey });
    }

    const mostrarError = (err: Error) => {
        message.error(err.message);
    };

    const crear = useMutation({
        mutationFn: crearCurso,
        onSuccess: () => {
            message.success("Curso creado");
            return refrescarTabla();
        },
        onError: mostrarError,
    });

    const actualizar = useMutation({
        mutationFn: actualizarCurso,
        onSuccess: () => {
            message.success("Curso actualizado");
            return refrescarTabla();
        },
        onError: mostrarError,
    });

    const eliminar = useMutation({
        mutationFn: eliminarCurso,
        onSuccess: () => {
            message.success("Curso eliminado");
            return refrescarTabla();
        },
        onError: mostrarError,
    });

    const guardar = (id: string | null, values: CursoFormValues, alTerminar: () => void) => {
        if (id === null) {
            crear.mutate(values, { onSuccess: alTerminar });
        } else {
            actualizar.mutate({ id, cambios: values }, { onSuccess: alTerminar });
        }
    };

    const toggleFavorito = (curso: Curso) => {
        actualizar.mutate({ id: curso.id, cambios: { favorito: !curso.favorito } });
    };

    return (
        <div className="stack">
            <h1 className="page-title">CRUD de cursos</h1>

            {error && <EstadoError mensaje={error.message} onReintentar={() => refetch()} />}

            <TablaCrudCursos
                cursos={data}
                cargando={isPending || actualizar.isPending}
                guardando={crear.isPending || actualizar.isPending}
                idEliminando={eliminar.isPending ? eliminar.variables : undefined}
                onGuardar={guardar}
                onEliminar={(id) => eliminar.mutate(id)}
                onFavorito={toggleFavorito}
            />
        </div>
    );
}
