import { Card, Form, Input, InputNumber, Select } from "antd";

import { BottonConfirmar } from "@/shared/components/BottonConfirmar.tsx";

import type { Curso, Nivel } from "../type.ts";

export type CursoFormValues = Omit<Curso, "id" | "favorito">;

interface FormularioCursoProps {
    onGuardar: (values: CursoFormValues) => void;
}

const NIVELES: { value: Nivel; label: string }[] = [
    { value: "basico", label: "Básico" },
    { value: "intermedio", label: "Intermedio" },
    { value: "avanzado", label: "Avanzado" },
];

export function FormularioCurso({ onGuardar }: FormularioCursoProps) {
    const [form] = Form.useForm<CursoFormValues>();

    const handleFinish = (values: CursoFormValues) => {
        onGuardar(values);
        form.resetFields();
    };

    return (
        <Card title="Nuevo curso">
            <Form<CursoFormValues>
                form={form}
                layout="vertical"
                onFinish={handleFinish}
                initialValues={{ nivel: "basico" }}
            >
                <Form.Item
                    label="Título"
                    name="titulo"
                    rules={[{ required: true, message: "Ingresa el título" }]}
                >
                    <Input placeholder="Ej. React desde cero" />
                </Form.Item>

                <Form.Item
                    label="Nivel"
                    name="nivel"
                    rules={[{ required: true, message: "Selecciona un nivel" }]}
                >
                    <Select options={NIVELES} />
                </Form.Item>

                <Form.Item
                    label="Horas"
                    name="horas"
                    rules={[{ required: true, message: "Ingresa las horas" }]}
                >
                    <InputNumber min={1} style={{ width: "100%" }} />
                </Form.Item>

                <BottonConfirmar type="primary" htmlType="submit" block>
                    Guardar curso
                </BottonConfirmar>
            </Form>
        </Card>
    );
}
