import type { Metadata } from "next";
import { MarcoPanel } from "@/shared/antd/marco-panel";
import { ProveedorAntd } from "@/shared/antd/proveedor-antd";

export const metadata: Metadata = {
  title: { default: "Mi panel | ATS", template: "%s | ATS" },
  robots: { index: false },
};

export default function LayoutPostulante({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body style={{ margin: 0 }}>
        <ProveedorAntd>
          <MarcoPanel titulo="Mi panel">{children}</MarcoPanel>
        </ProveedorAntd>
      </body>
    </html>
  );
}
