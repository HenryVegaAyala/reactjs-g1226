import "./App.css";

import { App as AntdApp, ConfigProvider, Layout, Menu, theme, type ThemeConfig } from "antd";
import { Link, Outlet, useLocation } from "react-router";

const { Header, Footer, Content } = Layout;

const opcionesMenu = [
    { key: "/", label: <Link to="/">Prácticas</Link> },
    { key: "/cursos", label: <Link to="/cursos">CRUD Cursos</Link> },
    { key: "/explorar", label: <Link to="/explorar">Explorar</Link> },
];

// Sin `tema` se usa el aspecto por defecto: header oscuro y contenido claro
const TEMAS: Record<"claro" | "oscuro", ThemeConfig> = {
    claro: {
        components: { Layout: { headerBg: "#fff", bodyBg: "#fff", footerBg: "#fff" } },
    },
    oscuro: { algorithm: theme.darkAlgorithm },
};

interface AppProps {
    tema?: keyof typeof TEMAS;
}

function App({ tema }: AppProps) {
    const { pathname } = useLocation();

    return (
        <ConfigProvider theme={tema && TEMAS[tema]}>
            {/* AntdApp aplica el color de texto y el tema a message/modal */}
            <AntdApp>
                <Layout className="app-layout">
                    <Header className="app-header">
                        <Menu
                            theme={tema === "claro" ? "light" : "dark"}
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
            </AntdApp>
        </ConfigProvider>
    );
}

export default App;
