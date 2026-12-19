import type { ReactNode } from 'react'
import { App as AntdApp, ConfigProvider } from 'antd'
import esES from 'antd/locale/es_ES'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider locale={esES}>
      <AntdApp>{children}</AntdApp>
    </ConfigProvider>
  )
}
