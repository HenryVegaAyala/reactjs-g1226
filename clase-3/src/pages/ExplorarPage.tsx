import { useQuery } from "@tanstack/react-query";
import { Col, Pagination, Row, Spin } from "antd";
import { Link, useSearchParams } from "react-router";

import { TarjetaCursoRemoto } from "@/features/cursos/components/TarjetaCursoRemoto.tsx";
import { cursosQueryOptions, POR_PAGINA } from "@/features/cursos/queries.ts";
import { EstadoQuery } from "@/shared/ui/EstadoQuery.tsx";

export function ExplorarPage() {
    // La página vive en la URL para conservarla al volver del detalle
    const [searchParams, setSearchParams] = useSearchParams();
    const pagina = Number(searchParams.get("pagina")) || 1;
    const { data, error, isPending, isFetching, refetch } = useQuery(cursosQueryOptions(pagina));

    return (
        <div className="stack">
            <h1 className="page-title">Explorar cursos</h1>

            {/* Ya hay datos y se están actualizando (p. ej. al cambiar de página) */}
            <Spin spinning={isFetching && !isPending}>
                <EstadoQuery
                    data={data}
                    error={error}
                    isPending={isPending}
                    onReintentar={() => refetch()}
                    estaVacio={({ cursos }) => cursos.length === 0}
                    mensajeVacio="No hay cursos"
                >
                    {({ cursos }) => (
                        <Row gutter={[16, 16]} style={{ minHeight: 200 }}>
                            {cursos.map((curso) => (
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
                    )}
                </EstadoQuery>
            </Spin>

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
