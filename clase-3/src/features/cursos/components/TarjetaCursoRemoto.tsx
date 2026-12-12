import { Card, Typography } from "antd";

import type { CursoRemoto } from "@/features/cursos/type.ts";

interface TarjetaCursoRemotoProps {
    curso: CursoRemoto;
}

export function TarjetaCursoRemoto({ curso }: TarjetaCursoRemotoProps) {
    return (
        <Card
            hoverable
            style={{ height: "100%", overflow: "hidden" }}
            cover={
                curso.imagen && (
                    <img
                        src={curso.imagen}
                        alt={curso.titulo}
                        loading="lazy"
                        style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover" }}
                    />
                )
            }
        >
            <Card.Meta
                title={<span title={curso.titulo}>{curso.titulo}</span>}
                description={
                    <Typography.Paragraph type="secondary" ellipsis={{ rows: 3 }} style={{ marginBottom: 0 }}>
                        {curso.descripcion || "Sin descripción"}
                    </Typography.Paragraph>
                }
            />
        </Card>
    );
}
