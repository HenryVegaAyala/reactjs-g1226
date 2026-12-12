import { Tabs } from "antd";

import { CursoPage } from "@/pages/CursoPage.tsx";
import { HooksPage } from "@/pages/HooksPage.tsx";
import { LaboratorioPage } from "@/pages/LaboratorioPage.tsx";

export function PracticasPage() {
    return (
        <Tabs
            items={[
                {
                    key: "cursos",
                    label: "Cursos",
                    children: <CursoPage />,
                },
                {
                    key: "laboratorios",
                    label: "Laboratorios",
                    children: <LaboratorioPage />,
                },
                {
                    key: "hooks",
                    label: "Hooks Propios",
                    children: <HooksPage />,
                },
            ]}
        />
    );
}
