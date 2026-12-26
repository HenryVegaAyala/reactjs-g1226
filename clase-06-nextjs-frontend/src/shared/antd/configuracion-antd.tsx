"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { App, ConfigProvider, type ThemeConfig } from "antd";
import esES from "antd/locale/es_ES";

const tema: ThemeConfig = {
  token: { colorPrimary: "#2563eb" },
  components: { Layout: { headerBg: "#111827" } },
};

export function ConfiguracionAntd({ children }: { children: React.ReactNode }) {
  return (
    <AntdRegistry>
      <ConfigProvider locale={esES} theme={tema}>
        <App>{children}</App>
      </ConfigProvider>
    </AntdRegistry>
  );
}
