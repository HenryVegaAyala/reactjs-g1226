"use client";

import { Flex, Layout, Typography } from "antd";
import Image from "next/image";
import { URL_PRINCIPAL } from "@/shared/lib/dominios";

interface Props {
  titulo: string;
  children: React.ReactNode;
}

/** Cabecera y contenido comunes a los dos paneles. */
export function MarcoPanel({ titulo, children }: Props) {
  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Layout.Header style={{ paddingInline: 24 }}>
        <Flex align="center" justify="space-between" style={{ height: "100%" }}>
          <Flex align="center" gap={12}>
            <Image src="/ats-icon.svg" alt="ATS" width={32} height={32} />
            <Typography.Text strong style={{ color: "#f9fafb" }}>
              {titulo}
            </Typography.Text>
          </Flex>
          {/* El sitio público está en otro dominio: aquí "/" es el propio panel. */}
          <a href={`${URL_PRINCIPAL}/trabajos`} style={{ color: "#f9fafb" }}>
            Ver ofertas
          </a>
        </Flex>
      </Layout.Header>
      <Layout.Content style={{ padding: 24 }}>{children}</Layout.Content>
    </Layout>
  );
}
