import { ExclamationCircleOutlined } from "@ant-design/icons";
import type { ButtonProps } from "antd";
import { App, Button } from "antd";
import type { ReactNode } from "react";

export interface BottonConfirmarProps extends Omit<ButtonProps, "onClick"> {
    titulo?: ReactNode;
    descripcion?: ReactNode;
    textoAceptar?: string;
    textoCancelar?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
}

export function BottonConfirmar({
    titulo = "¿Estás seguro?",
    descripcion = "Esta acción requiere tu confirmación.",
    textoAceptar = "Aceptar",
    textoCancelar = "Cancelar",
    onConfirm,
    onCancel,
    children = "Confirmar",
    ...resto
}: BottonConfirmarProps) {
    const { modal } = App.useApp();

    const manejarClick = () => {
        modal.confirm({
            title: titulo,
            content: descripcion,
            icon: <ExclamationCircleOutlined />,
            okText: textoAceptar,
            cancelText: textoCancelar,
            onOk: onConfirm,
            onCancel: onCancel,
        });
    };

    return (
        <Button {...resto} onClick={manejarClick}>
            {children}
        </Button>
    );
}
