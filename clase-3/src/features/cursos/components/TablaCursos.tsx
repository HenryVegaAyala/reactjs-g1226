import { StarFilled, StarOutlined } from "@ant-design/icons";
import type { TableProps } from "antd";
import { Button, Space, Table } from "antd";

import type { Curso } from "../type.ts";

interface TablaCursosProps {
    cursos: Curso[];
    onEditar?: (curso: Curso) => void;
    onEliminar?: (curso: Curso) => void;
    onFavorito?: (curso: Curso) => void;
}

export function TablaCursos({ cursos, onEditar, onEliminar, onFavorito }: TablaCursosProps) {
    const columns: TableProps<Curso>["columns"] = [
        {
            title: "Título",
            dataIndex: "titulo",
            key: "titulo",
        },
        {
            title: "Nivel",
            dataIndex: "nivel",
            key: "nivel",
        },
        {
            title: "Horas",
            dataIndex: "horas",
            key: "horas",
            align: "right",
        },
        {
            title: "Acciones",
            key: "acciones",
            render: (_, curso) => (
                <Space>
                    <Button
                        type="text"
                        aria-label={curso.favorito ? "Quitar de favoritos" : "Marcar como favorito"}
                        aria-pressed={curso.favorito}
                        icon={
                            curso.favorito ? (
                                <StarFilled style={{ color: "#faad14" }} />
                            ) : (
                                <StarOutlined />
                            )
                        }
                        onClick={() => onFavorito?.(curso)}
                    />
                    <Button type="link" onClick={() => onEditar?.(curso)}>
                        Editar
                    </Button>
                    <Button type="link" danger onClick={() => onEliminar?.(curso)}>
                        Eliminar
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <Table<Curso>
            columns={columns}
            dataSource={cursos}
            rowKey="id"
            scroll={{ x: "max-content" }}
        />
    );
}
