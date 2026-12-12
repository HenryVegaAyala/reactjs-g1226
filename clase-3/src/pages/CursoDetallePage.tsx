import { ArrowLeftOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { Alert, Button, Skeleton } from "antd";
import { Link, useLocation, useParams, useSearchParams } from "react-router";

import { DetalleCurso } from "@/features/cursos/components/DetalleCurso.tsx";
import { cursoQueryOptions } from "@/features/cursos/queries.ts";

export function CursoDetallePage() {
    const { id = "" } = useParams();
    const [parametros, setParametros] = useSearchParams()
    console.log("parametros: ", parametros);

    // Query string del listado, para volver a la misma página
    const { state } = useLocation() as { state: { search?: string } | null };
    const { data, error, isPending, refetch } = useQuery(cursoQueryOptions(id));

    return (
        <div className="stack">
            <div>
                <Link to={{ pathname: "/explorar", search: state?.search }}>
                    <ArrowLeftOutlined /> Volver a explorar
                </Link>
            </div>

            {error && (
                <Alert
                    type="error"
                    showIcon
                    title={error.message}
                    action={<Button onClick={() => refetch()}>Reintentar</Button>}
                />
            )}

            {isPending && <Skeleton active paragraph={{ rows: 8 }} />}

            {data && <DetalleCurso curso={data} />}
        </div>
    );
}
