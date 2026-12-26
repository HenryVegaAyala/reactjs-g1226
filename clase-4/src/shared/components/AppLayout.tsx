import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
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
  { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/tareas', icon: <CheckSquareOutlined />, label: 'Tareas' },
  { key: '/usuarios', icon: <TeamOutlined />, label: 'Usuarios' },
  { key: '/configuracion', icon: <SettingOutlined />, label: 'Configuración' },
] satisfies MenuProps['items']

// Layout de la ruta raíz: cada key del menú es una ruta y la página activa se
// renderiza en <Outlet />.
export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken()

  const currentItem = menuItems.find((item) => item.key === pathname)
  const currentLabel = currentItem?.label ?? 'Página no encontrada'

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
            selectedKeys={currentItem ? [currentItem.key] : []}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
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
            <Outlet />
          </Content>
          <Footer style={{ textAlign: 'center' }}>
            Captech React ©{currentYear}
          </Footer>
        </Layout>
      </Layout>
    </Layout>
  )
}
