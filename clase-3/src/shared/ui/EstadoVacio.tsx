import { Empty } from "antd";

interface EstadoVacioProps {
    descripcion?: string;
}

export function EstadoVacio({ descripcion = "No hay datos" }: EstadoVacioProps) {
    return <Empty description={descripcion} />;
}
