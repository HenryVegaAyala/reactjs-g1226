import { Card } from "antd";

import { Cronometro } from "@/features/cursos/components/Cronometro.tsx";
import { TarjetaCurso } from "@/features/cursos/components/TarjetaCurso.tsx";
import { Contador } from "@/shared/components/Contador.tsx";

export function LaboratorioPage() {
    return (
        <div className="stack">
            <Card title="Lab 1 · Tarjeta con useState">
                <TarjetaCurso titulo="React desde cero" cuposTotales={3} />
                <TarjetaCurso titulo="Nextjs desde cero" cuposTotales={3} />
            </Card>

            <Card title="Lab 2 · Cronometro con useEffect">
                <Cronometro />
            </Card>

            <Card title="Lab 3 · Hooks propios">
                <Contador />
            </Card>
        </div>
    );
}
