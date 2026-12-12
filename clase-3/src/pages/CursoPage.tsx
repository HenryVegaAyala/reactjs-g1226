import {useState} from "react";
import {Col, Row} from "antd";
import {TablaCursos} from "@/features/cursos/components/TablaCursos.tsx";
import {FormularioCurso} from "@/features/cursos/components/FormularioCurso.tsx";
import type {CursoFormValues} from "@/features/cursos/components/FormularioCurso.tsx";
import {CURSOS_INICIALES} from "@/features/cursos/data.ts";
import type {Curso} from "@/features/cursos/type.ts";

export function CursoPage() {
    const [cursos, setCursos] = useState<Curso[]>(CURSOS_INICIALES)

    const agregarCurso = (values: CursoFormValues) => {
        setCursos((prev) => [
            ...prev,
            {...values, id: crypto.randomUUID(), favorito: false},
        ])
    }

    const toggleFavorito = (curso: Curso) => {
        setCursos((prev) =>
            prev.map((c) => (c.id === curso.id ? {...c, favorito: !c.favorito} : c)),
        )
    }

    return (
        <div>
            <h1 className="page-title">Cursos</h1>

            <Row gutter={[24, 24]} align="top">
                <Col xs={24} lg={16}>
                    <TablaCursos cursos={cursos} onFavorito={toggleFavorito} />
                </Col>
                <Col xs={24} lg={8}>
                    <FormularioCurso onGuardar={agregarCurso} />
                </Col>
            </Row>
        </div>
    )
}
