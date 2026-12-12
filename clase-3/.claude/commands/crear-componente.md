---
description: Crea un componente reutilizable en src/shared/components con antd e iconos de @ant-design/icons
argument-hint: <NombreDelComponente> [descripción breve]  (ej. BotonConfirmar botón con icono que pide confirmación)
---

Crea un componente reutilizable a partir de: `$ARGUMENTS`

## Reglas

1. **Nombre**: el primer token de `$ARGUMENTS` es el nombre. Conviértelo a PascalCase (`boton-confirmar` -> `BotonConfirmar`). El resto del texto es la descripción del propósito. Si `$ARGUMENTS` está vacío, pregunta el nombre y no hagas nada más.
2. **Antes de crear**: revisa `src/shared/components/`. Si ya existe `<Nombre>.tsx`, no lo sobrescribas: avísame y detente.
3. **Ubicación**: `src/shared/components/<Nombre>.tsx` (un archivo por componente; si necesita CSS propio, `<Nombre>.css` junto a él). No lo pongas dentro de `features/`.
4. **Reutilizable de verdad**:
   - Sin lógica de negocio ni imports desde `features/`. Todo llega por props.
   - `export function <Nombre>` con nombre, sin `export default`.
   - Props en una `interface <Nombre>Props` exportada; opcionales con valores por defecto; permite `className` y `style` cuando tenga sentido.
   - Si envuelve un componente de antd, extiende sus props (p. ej. `extends ButtonProps`) en vez de redefinirlas.
   - Los callbacks se tipan explícitamente (`onConfirm?: () => void`).
5. **antd**: usa componentes de `antd` (v6) y sus iconos de `@ant-design/icons` (elige el icono que mejor encaje con el propósito, importado por nombre: `import { DeleteOutlined } from "@ant-design/icons"`). No importes CSS de antd. Para `message`/`notification`/`modal` usa `App.useApp()`.
6. **Textos en español**.
7. **TypeScript estricto**: prohibido `any`, `as any`, `@ts-ignore` y `@ts-expect-error`. Sin variables ni imports sin usar.
8. **Estilo**: sigue `src/shared/components/Contador.tsx` (indentación de 4 espacios, comillas dobles, punto y coma).
9. No modifiques `main.tsx`, `App.tsx` ni otros archivos existentes.

## Verificación

Ejecuta `npx tsc -b` y `pnpm lint`. Reporta solo los errores atribuibles a los archivos nuevos; corrígelos. Si hay errores preexistentes en otros archivos, menciónalos pero no los toques.

## Salida

Resume en pocas líneas: archivo creado, tabla corta de props y un ejemplo de uso (`<Nombre ... />`).
