import "./App.css";

import { Layout, Menu } from "antd";
import { Link, Outlet, useLocation } from "react-router";

const { Header, Footer, Content } = Layout;

const opcionesMenu = [
    { key: "/", label: <Link to="/">Prácticas</Link> },
    { key: "/explorar", label: <Link to="/explorar">Explorar</Link> },
];

function App() {
    const { pathname } = useLocation();

    return (
        <Layout className="app-layout">
            <Header className="app-header">
                <Menu
                    theme="dark"
                    mode="horizontal"
                    selectedKeys={[pathname.startsWith("/explorar") ? "/explorar" : pathname]}
                    items={opcionesMenu}
                    style={{ flex: 1, minWidth: 0 }}
                />
            </Header>
            <Content className="app-content">
                <Outlet />
            </Content>
            <Footer className="app-footer">Ant Design ©2026 Created by Ant UED</Footer>
        </Layout>
    );
}

export default App;
