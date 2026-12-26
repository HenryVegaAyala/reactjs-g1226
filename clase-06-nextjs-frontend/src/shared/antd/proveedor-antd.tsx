import { connection } from "next/server";
import { Suspense } from "react";
import { ConfiguracionAntd } from "./configuracion-antd";

/**
 * Estilos en el HTML del servidor, tema e idioma de Ant Design.
 *
 * AntdRegistry genera un id aleatorio, que `cacheComponents` no permite prerenderizar. Por
 * eso los paneles se renderizan en cada petición, dentro de `<Suspense>`.
 */
export function ProveedorAntd({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p style={{ padding: 24, fontFamily: "sans-serif" }}>Cargando…</p>}>
      <PorPeticion>{children}</PorPeticion>
    </Suspense>
  );
}

async function PorPeticion({ children }: { children: React.ReactNode }) {
  await connection();
  return <ConfiguracionAntd>{children}</ConfiguracionAntd>;
}
