import { ExportOutlined } from "@ant-design/icons";
import { Button, Card, Col, Descriptions, Row, Space, Tag, Typography } from "antd";

import type { CursoRemoto } from "@/features/cursos/type.ts";

interface DetalleCursoProps {
    curso: CursoRemoto;
}

const nombresIdiomas = new Intl.DisplayNames(["es"], { type: "language" });

export function DetalleCurso({ curso }: DetalleCursoProps) {
    return (
        <Card>
            <Row gutter={[24, 24]}>
                {curso.imagen && (
                    <Col xs={24} md={10}>
                        <img
                            src={curso.imagen}
                            alt={curso.titulo}
                            style={{ width: "100%", borderRadius: 8 }}
                        />
                    </Col>
                )}
                <Col xs={24} md={curso.imagen ? 14 : 24}>
                    <Typography.Title level={2} style={{ marginTop: 0 }}>
                        {curso.titulo}
                    </Typography.Title>
                    <Typography.Paragraph style={{ whiteSpace: "pre-line" }}>
                        {curso.descripcion || "Sin descripción"}
                    </Typography.Paragraph>
                    <Button
                        type="primary"
                        icon={<ExportOutlined />}
                        href={`https://www.coursera.org/learn/${curso.slug}`}
                        target="_blank"
                        rel="noreferrer"
                    >
                        Ver en Coursera
                    </Button>
                </Col>
            </Row>

            <Descriptions
                title="Detalles"
                bordered
                column={1}
                style={{ marginTop: 24 }}
                items={[
                    { key: "carga", label: "Carga de trabajo", children: curso.carga },
                    {
                        key: "idiomas",
                        label: "Idiomas",
                        children: curso.idiomas.length ? (
                            <Space wrap>
                                {curso.idiomas.map((idioma) => (
                                    <Tag key={idioma}>{nombresIdiomas.of(idioma)}</Tag>
                                ))}
                            </Space>
                        ) : (
                            "No indicados"
                        ),
                    },
                    { key: "slug", label: "Slug", children: curso.slug },
                    { key: "id", label: "ID", children: curso.id },
                ]}
            />
        </Card>
    );
}
