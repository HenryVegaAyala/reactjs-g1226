import { useState, type ReactNode } from 'react'
import { Breadcrumb, Layout, Menu, Typography, theme, type MenuProps } from 'antd'
import {
  CheckSquareOutlined,
  DashboardOutlined,
  SettingOutlined,
  TeamOutlined,
} from '@ant-design/icons'

const { Header, Sider, Content, Footer } = Layout
const currentYear = new Date().getFullYear()

const menuItems = [
  { key: 'dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: 'tasks', icon: <CheckSquareOutlined />, label: 'Tareas' },
  { key: 'users', icon: <TeamOutlined />, label: 'Usuarios' },
  { key: 'settings', icon: <SettingOutlined />, label: 'Configuración' },
] satisfies MenuProps['items']

type AppLayoutProps = {
  children: ReactNode
  selectedKey?: string
  onNavigate?: (key: string) => void
}

export function AppLayout({ children, selectedKey = 'dashboard', onNavigate }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(false)
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken()

  const currentLabel = menuItems.find((item) => item.key === selectedKey)?.label ?? selectedKey

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center' }}>
        <Typography.Text strong style={{ color: '#fff', fontSize: 18 }}>
          Captech · Sesión 4
        </Typography.Text>
      </Header>

      <Layout>
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          breakpoint="lg"
          width={220}
          style={{ background: colorBgContainer }}
        >
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            items={menuItems}
            onClick={({ key }) => onNavigate?.(key)}
            style={{ height: '100%', borderInlineEnd: 0 }}
          />
        </Sider>

        <Layout style={{ padding: '0 24px' }}>
          <Breadcrumb
            style={{ margin: '16px 0' }}
            items={[{ title: 'Inicio' }, { title: currentLabel }]}
          />
          <Content
            style={{
              padding: 24,
              margin: 0,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            {children}
          </Content>
          <Footer style={{ textAlign: 'center' }}>
            Captech React ©{currentYear}
          </Footer>
        </Layout>
      </Layout>
    </Layout>
  )
}
