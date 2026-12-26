import type { Metadata } from "next";
import { MarcoPanel } from "@/shared/antd/marco-panel";
import { ProveedorAntd } from "@/shared/antd/proveedor-antd";

export const metadata: Metadata = {
  title: { default: "Administración | ATS", template: "%s | ATS" },
  robots: { index: false },
};

export default function LayoutAdmin({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body style={{ margin: 0 }}>
        <ProveedorAntd>
          <MarcoPanel titulo="Administración">{children}</MarcoPanel>
        </ProveedorAntd>
      </body>
    </html>
  );
}
