import { Card, Empty, Flex } from "antd";
import { LimpiarCache } from "@/features/ofertas/components/panel/limpiar-cache";

export default function PaginaAdmin() {
  return (
    <Flex vertical gap={24}>
      <Card title="Resumen">
        <Empty description="Aquí verás el resumen de ofertas y postulaciones." />
      </Card>
      <Card title="Caché">
        <LimpiarCache />
      </Card>
    </Flex>
  );
}
