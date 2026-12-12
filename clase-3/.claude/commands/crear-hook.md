---
description: Crea un hook propio y un componente que lo use (TypeScript estricto, sin any)
argument-hint: <nombreDelHook>  (ej. useContador)
---

Crea un hook propio llamado `$ARGUMENTS` y un componente que lo use.

## Reglas

1. **Nombre**: si `$ARGUMENTS` no empieza con `use`, anteponlo (`contador` -> `useContador`). Debe estar en camelCase. Si está vacío, pregunta el nombre y no hagas nada más.
2. **Antes de crear**: revisa `src/hooks/` y `src/shared/components/`. Si ya existe el hook o el componente, no lo sobrescribas: avísame y detente.
3. **Hook**: `src/hooks/<nombreDelHook>.ts`
   - Una función exportada con nombre (`export function`), sin `export default`.
   - Parámetros con valores por defecto y tipos explícitos.
   - Tipo de retorno explícito mediante una `interface` exportada (`Use<Nombre>`), usando objeto con nombres (o tupla `as const` si es de un solo valor + acción, como `useToggle`).
   - Estado con `useState<T>` tipado; funciones estables con `useCallback`.
   - Infiere el propósito del nombre y elige una API mínima y coherente.
4. **Componente**: `src/shared/components/<Nombre>.tsx` (sin el prefijo `use`, PascalCase).
   - Función exportada con nombre, props con una `interface <Nombre>Props` (props opcionales con defaults).
   - Usa el hook importándolo con el alias `@/hooks/<nombreDelHook>.ts`.
   - UI con componentes de `antd` (sin importar CSS de antd). Textos en español.
5. **TypeScript estricto**: prohibido `any`, `as any`, `@ts-ignore` y `@ts-expect-error`. Sin variables ni imports sin usar.
6. **Estilo**: sigue el estilo de `src/hooks/useToggle.ts` y `src/features/cursos/components/Cronometro.tsx` (indentación de 4 espacios, comillas dobles, punto y coma).
7. No modifiques `main.tsx`, `App.tsx` ni otros archivos existentes.

## Verificación

Ejecuta `npx tsc -b` y `pnpm lint`. Reporta solo los errores atribuibles a los archivos nuevos; corrígelos. Si hay errores preexistentes en otros archivos, menciónalos pero no los toques.

## Salida

Resume en pocas líneas: archivos creados, la API del hook y un ejemplo de uso del componente (`<Nombre />`).
