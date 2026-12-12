import { Skeleton } from "antd";

interface EstadoCargandoProps {
    filas?: number;
}

export function EstadoCargando({ filas = 8 }: EstadoCargandoProps) {
    return <Skeleton active paragraph={{ rows: filas }} />;
}
