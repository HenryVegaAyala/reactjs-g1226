import { useQuery } from "@tanstack/react-query";
import { Alert, Button, Col, Empty, Pagination, Row, Spin } from "antd";
import { useState } from "react";

import { TarjetaCursoRemoto } from "@/features/cursos/components/TarjetaCursoRemoto.tsx";
import { cursosQueryOptions, POR_PAGINA } from "@/features/cursos/queries.ts";

export function ExplorarPage() {
    const [pagina, setPagina] = useState(1);
    const { data, error, isFetching, refetch } = useQuery(cursosQueryOptions(pagina));

    return (
        <div className="stack">
            <h1 className="page-title">Explorar cursos</h1>

            {error && (
                <Alert
                    type="error"
                    showIcon
                    title={error.message}
                    action={<Button onClick={() => refetch()}>Reintentar</Button>}
                />
            )}

            <Spin spinning={isFetching}>
                <Row gutter={[16, 16]} style={{ minHeight: 200 }}>
                    {data?.cursos.map((curso) => (
                        <Col key={curso.id} xs={24} sm={12} md={8} lg={6}>
                            <TarjetaCursoRemoto curso={curso} />
                        </Col>
                    ))}
                </Row>
            </Spin>

            {data?.cursos.length === 0 && <Empty description="No hay cursos" />}

            {data && (
                <Pagination
                    align="center"
                    current={pagina}
                    pageSize={POR_PAGINA}
                    total={data.total}
                    onChange={setPagina}
                    showSizeChanger={false}
                />
            )}
        </div>
    );
}
