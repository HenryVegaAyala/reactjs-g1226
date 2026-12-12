import type { ReactNode } from "react";

import { EstadoCargando } from "@/shared/ui/EstadoCargando.tsx";
import { EstadoError } from "@/shared/ui/EstadoError.tsx";
import { EstadoVacio } from "@/shared/ui/EstadoVacio.tsx";

interface EstadoQueryProps<T> {
    data: T | undefined;
    error: Error | null;
    isPending: boolean;
    onReintentar?: () => void;
    /** Por defecto: `null` o un arreglo sin elementos. */
    estaVacio?: (data: T) => boolean;
    mensajeVacio?: string;
    children: (data: T) => ReactNode;
}

function sinElementos(data: unknown) {
    return data === null || (Array.isArray(data) && data.length === 0);
}

export function EstadoQuery<T>({
    data,
    error,
    isPending,
    onReintentar,
    estaVacio = sinElementos,
    mensajeVacio,
    children,
}: EstadoQueryProps<T>) {
    if (isPending) return <EstadoCargando />;

    const alerta = error && <EstadoError mensaje={error.message} onReintentar={onReintentar} />;

    if (data === undefined) return alerta || <EstadoVacio descripcion={mensajeVacio} />;

    // Si falla una actualización, los datos anteriores siguen visibles bajo la alerta
    return (
        <div className="stack">
            {alerta}
            {estaVacio(data) ? <EstadoVacio descripcion={mensajeVacio} /> : children(data)}
        </div>
    );
}
