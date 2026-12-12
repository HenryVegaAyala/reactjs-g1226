import { Button } from "antd";
import { useState } from "react";

interface TarjetaCursoProps {
    titulo: string;
    cuposTotales: number;
}

export function TarjetaCurso({ titulo, cuposTotales }: TarjetaCursoProps) {
    const [inscritos, setInscritos] = useState(0);
    const [favorito, setFavorito] = useState(false);
    const [detalle, setDetalle] = useState(false);

    const cuposLibres: number = cuposTotales - inscritos;
    const lleno: boolean = cuposLibres === 0;

    return (
        <article>
            <h3>
                {titulo} {favorito && "★"}
            </h3>

            <p>Cupos libres: {cuposLibres}</p>

            <div className="acciones">
                <Button onClick={() => setInscritos((n) => n + 1)} disabled={lleno}>
                    Inscribirme
                </Button>

                <Button onClick={() => setInscritos((n) => n - 1)} disabled={inscritos === 0}>
                    Cancelar
                </Button>

                <Button onClick={() => setFavorito((f) => !f)}>
                    {favorito ? "Quitar de favoritos" : "Marcar favorito"}
                </Button>

                <Button onClick={() => setDetalle((d) => !d)}>
                    {detalle ? "Ocultar detalle" : "Ver detalle"}
                </Button>
            </div>

            {detalle && <p>Curso practico de {cuposTotales} cupos</p>}
            {lleno && <p>Curso lleno</p>}
        </article>
    );
}
