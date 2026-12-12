import { useQuery } from "@tanstack/react-query";
import { Alert, Button, Col, Empty, Pagination, Row, Skeleton, Spin } from "antd";
import { Link, useSearchParams } from "react-router";

import { TarjetaCursoRemoto } from "@/features/cursos/components/TarjetaCursoRemoto.tsx";
import { cursosQueryOptions, POR_PAGINA } from "@/features/cursos/queries.ts";

export function ExplorarPage() {
    // La página vive en la URL para conservarla al volver del detalle
    const [searchParams, setSearchParams] = useSearchParams();
    const pagina = Number(searchParams.get("pagina")) || 1;
    const { data, error, isPending, isFetching, refetch } = useQuery(cursosQueryOptions(pagina));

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

            {/* Primera carga: todavía no hay datos que mostrar */}
            {isPending && <Skeleton active paragraph={{ rows: 8 }} />}

            {/* Ya hay datos y se están actualizando (p. ej. al cambiar de página) */}
            <Spin spinning={isFetching && !isPending}>
                <Row gutter={[16, 16]} style={{ minHeight: 200 }}>
                    {data?.cursos.map((curso) => (
                        <Col key={curso.id} xs={24} sm={12} md={8} lg={6}>
                            <Link
                                to={`/explorar/${curso.id}`}
                                state={{ search: searchParams.toString() }}
                                style={{ display: "block", height: "100%" }}
                            >
                                <TarjetaCursoRemoto curso={curso} />
                            </Link>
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
                    onChange={(nueva) => setSearchParams({ pagina: String(nueva) })}
                    showSizeChanger={false}
                />
            )}
        </div>
    );
}
