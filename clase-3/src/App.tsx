import "./App.css";

import { Layout, Tabs } from "antd";

import { CursoPage } from "@/pages/CursoPage.tsx";
import { HooksPage } from "@/pages/HooksPage.tsx";
import { LaboratorioPage } from "@/pages/LaboratorioPage.tsx";

const { Header, Footer, Content } = Layout;

function App() {
    return (
        <Layout className="app-layout">
            <Header className="app-header">
                <div className="demo-logo" />
            </Header>
            <Content className="app-content">
                <Tabs
                    items={[
                        {
                            key: "cursos",
                            label: "Cursos",
                            children: <CursoPage />,
                        },
                        {
                            key: "laboratorios",
                            label: "Laboratorios",
                            children: <LaboratorioPage />,
                        },
                        {
                            key: "hooks",
                            label: "Hooks Propios",
                            children: <HooksPage />,
                        },
                    ]}
                />
            </Content>
            <Footer className="app-footer">Ant Design ©2026 Created by Ant UED</Footer>
        </Layout>
    );
}

export default App;
