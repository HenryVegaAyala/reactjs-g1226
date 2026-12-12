import {
    CheckOutlined,
    CloseOutlined,
    DeleteOutlined,
    EditOutlined,
    PlusOutlined,
    StarFilled,
    StarOutlined,
} from "@ant-design/icons";
import type { TableProps } from "antd";
import { Button, Form, Input, InputNumber, Popconfirm, Select, Space, Table, Tag } from "antd";
import { useState } from "react";

import { NIVELES } from "@/features/cursos/data.ts";
import type { Curso, CursoFormValues } from "@/features/cursos/type.ts";

// Id de la fila temporal del curso que todavía no existe
const ID_NUEVO = "nuevo";

const FILA_NUEVA: Curso = {
    id: ID_NUEVO,
    titulo: "",
    nivel: "basico",
    horas: 1,
    favorito: false,
};

interface TablaCrudCursosProps {
    cursos: Curso[];
    cargando: boolean;
    guardando: boolean;
    idEliminando?: string;
    /** `id` es `null` al crear. Llamar `alTerminar` cierra la fila en edición. */
    onGuardar: (id: string | null, values: CursoFormValues, alTerminar: () => void) => void;
    onEliminar: (id: string) => void;
    onFavorito: (curso: Curso) => void;
}

export function TablaCrudCursos({
    cursos,
    cargando,
    guardando,
    idEliminando,
    onGuardar,
    onEliminar,
    onFavorito,
}: TablaCrudCursosProps) {
    const [form] = Form.useForm<CursoFormValues>();
    const [idEditando, setIdEditando] = useState<string | null>(null);
    const [pagina, setPagina] = useState(1);

    const hayEdicion = idEditando !== null;
    const filas = idEditando === ID_NUEVO ? [FILA_NUEVA, ...cursos] : cursos;

    const editar = (curso: Curso) => {
        form.resetFields();
        form.setFieldsValue({
            titulo: curso.titulo,
            nivel: curso.nivel,
            horas: curso.horas,
        });
        setIdEditando(curso.id);
    };

    const agregar = () => {
        setPagina(1);
        editar(FILA_NUEVA);
    };

    const cancelar = () => setIdEditando(null);

    const guardar = (values: CursoFormValues) => {
        onGuardar(idEditando === ID_NUEVO ? null : idEditando, values, cancelar);
    };

    const columns: TableProps<Curso>["columns"] = [
        {
            title: "Título",
            dataIndex: "titulo",
            width: 320,
            render: (titulo: string, curso) =>
                curso.id === idEditando ? (
                    <Form.Item
                        name="titulo"
                        style={{ margin: 0 }}
                        rules={[{ required: true, whitespace: true, message: "Ingresa el título" }]}
                    >
                        <Input placeholder="Ej. React desde cero" autoFocus />
                    </Form.Item>
                ) : (
                    titulo
                ),
        },
        {
            title: "Nivel",
            dataIndex: "nivel",
            width: 180,
            render: (nivel: Curso["nivel"], curso) =>
                curso.id === idEditando ? (
                    <Form.Item name="nivel" style={{ margin: 0 }} rules={[{ required: true }]}>
                        <Select options={NIVELES} style={{ width: "100%" }} />
                    </Form.Item>
                ) : (
                    <Tag>{NIVELES.find((n) => n.value === nivel)?.label}</Tag>
                ),
        },
        {
            title: "Horas",
            dataIndex: "horas",
            width: 140,
            align: "right",
            render: (horas: number, curso) =>
                curso.id === idEditando ? (
                    <Form.Item
                        name="horas"
                        style={{ margin: 0 }}
                        rules={[{ required: true, message: "Ingresa las horas" }]}
                    >
                        <InputNumber min={1} style={{ width: "100%" }} />
                    </Form.Item>
                ) : (
                    horas
                ),
        },
        {
            title: "Acciones",
            key: "acciones",
            width: 220,
            render: (_, curso) =>
                curso.id === idEditando ? (
                    <Space>
                        <Button
                            type="primary"
                            htmlType="submit"
                            icon={<CheckOutlined />}
                            loading={guardando}
                        >
                            Guardar
                        </Button>
                        <Button icon={<CloseOutlined />} onClick={cancelar} disabled={guardando}>
                            Cancelar
                        </Button>
                    </Space>
                ) : (
                    <Space>
                        <Button
                            type="text"
                            aria-label={
                                curso.favorito ? "Quitar de favoritos" : "Marcar como favorito"
                            }
                            aria-pressed={curso.favorito}
                            icon={
                                curso.favorito ? (
                                    <StarFilled style={{ color: "#faad14" }} />
                                ) : (
                                    <StarOutlined />
                                )
                            }
                            disabled={hayEdicion}
                            onClick={() => onFavorito(curso)}
                        />
                        <Button
                            type="link"
                            icon={<EditOutlined />}
                            disabled={hayEdicion}
                            onClick={() => editar(curso)}
                        >
                            Editar
                        </Button>
                        <Popconfirm
                            title="¿Eliminar este curso?"
                            description={curso.titulo}
                            okText="Eliminar"
                            okButtonProps={{ danger: true }}
                            onConfirm={() => onEliminar(curso.id)}
                            disabled={hayEdicion}
                        >
                            <Button
                                type="link"
                                danger
                                icon={<DeleteOutlined />}
                                disabled={hayEdicion}
                                loading={idEliminando === curso.id}
                            >
                                Eliminar
                            </Button>
                        </Popconfirm>
                    </Space>
                ),
        },
    ];

    return (
        <div className="stack">
            <div className="acciones">
                <Button type="primary" icon={<PlusOutlined />} onClick={agregar} disabled={hayEdicion}>
                    Nuevo curso
                </Button>
            </div>

            <Form<CursoFormValues> form={form} onFinish={guardar}>
                <Table<Curso>
                    columns={columns}
                    dataSource={filas}
                    rowKey="id"
                    loading={cargando}
                    scroll={{ x: "max-content" }}
                    pagination={{ current: pagina, onChange: setPagina, disabled: hayEdicion }}
                />
            </Form>
        </div>
    );
}
