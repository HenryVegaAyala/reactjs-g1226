import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Reglas de dependencia del README: "Interfaz por grupo" y "Arquitectura basada en features".
const SIN_ANTD = {
  group: ["antd", "antd/**", "@ant-design/**", "**/shared/antd/**", "**/components/panel/**"],
  message: "Ant Design y los componentes de panel solo se usan en los paneles.",
};
const SIN_PUBLICO = {
  group: ["**/shared/ui/**", "**/components/publico/**", "**/globals.css"],
  message: "Los componentes públicos y Tailwind no se usan en los paneles.",
};
const SHARED = {
  group: ["@/app/**", "@/features/**", "**/../app/**", "**/../features/**"],
  message: "shared no puede importar de app ni de features.",
};
const FEATURES = {
  group: ["@/app/**", "@/features/**", "**/../app/**", "**/../features/**"],
  message:
    "Una feature no importa de app ni de otra feature. Dentro de la misma, usa rutas relativas.",
};

// Si varios bloques coinciden con un archivo, ESLint aplica solo el último: cada uno
// lleva todas sus restricciones, y van del más general al más específico.
const restringir = (files, ...patterns) => ({
  files,
  rules: { "no-restricted-imports": ["error", { patterns }] },
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  restringir(["src/app/(publico)/**", "src/app/global-not-found.tsx"], SIN_ANTD),
  restringir(["src/app/(postulante)/**", "src/app/(admin)/**"], SIN_PUBLICO),
  restringir(["src/shared/**"], SHARED, SIN_ANTD),
  restringir(["src/shared/antd/**"], SHARED, SIN_PUBLICO),
  restringir(["src/features/**"], FEATURES, SIN_ANTD),
  restringir(["src/features/*/components/panel/**"], FEATURES, SIN_PUBLICO),
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
