import { expect, test, type Page } from '@playwright/test'

type DatosUsuario = { nombre: string; email: string; rol?: 'Admin' | 'Editor' | 'Lector' }

/** Llena el formulario (sin enviarlo). El rol por defecto del formulario es "lector". */
async function llenarFormulario(page: Page, { nombre, email, rol }: DatosUsuario) {
  await campo(page, 'Nombre').fill(nombre)
  await campo(page, 'Email').fill(email)
  if (rol) await elegirRol(page, rol)
}

async function elegirRol(page: Page, rol: string) {
  await campo(page, 'Rol').click()
  await page.locator(`.ant-select-item-option[title="${rol}"]`).click()
}

async function agregarUsuario(page: Page, datos: DatosUsuario) {
  await llenarFormulario(page, datos)
  await page.getByRole('button', { name: 'Agregar usuario' }).click()
  await expect(filaDe(page, datos.nombre)).toBeVisible()
}

/** Campos del formulario: se buscan por rol para no chocar con las cabeceras de la tabla. */
const campo = (page: Page, etiqueta: string) =>
  page.getByRole('form').getByLabel(etiqueta, { exact: true })

const filaDe = (page: Page, nombre: string) => page.getByRole('row').filter({ hasText: nombre })

test.describe('Página de usuarios', () => {
  // El store de zustand vive en memoria: cada test empieza con una carga nueva y sin usuarios.
  test.beforeEach(async ({ page }) => {
    await page.goto('/usuarios')
  })

  test('muestra el título, el formulario vacío y el estado sin usuarios', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Usuarios', level: 3 })).toBeVisible()
    await expect(page.getByRole('form', { name: 'Nuevo usuario' })).toBeVisible()
    await expect(page.getByText('No hay usuarios todavía')).toBeVisible()
  })

  test('se llega desde el menú lateral', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('menuitem', { name: 'Usuarios' }).click()
    await expect(page).toHaveURL(/\/usuarios$/)
    await expect(page.getByRole('heading', { name: 'Usuarios', level: 3 })).toBeVisible()
  })

  test('crea un usuario y lo muestra en la tabla', async ({ page }) => {
    await llenarFormulario(page, { nombre: 'Ana Pérez', email: 'ANA@Ejemplo.com', rol: 'Admin' })
    await page.getByRole('button', { name: 'Agregar usuario' }).click()

    await expect(page.getByText('Usuario creado')).toBeVisible()
    const fila = filaDe(page, 'Ana Pérez')
    await expect(fila).toBeVisible()
    // el schema normaliza el email a minúsculas
    await expect(fila).toContainText('ana@ejemplo.com')
    await expect(fila).toContainText('admin')
    await expect(page.getByText('1 activo de 1')).toBeVisible()

    // el formulario se limpia tras guardar
    await expect(campo(page, 'Nombre')).toHaveValue('')
    await expect(campo(page, 'Email')).toHaveValue('')
  })

  test('valida el nombre con el schema de zod', async ({ page }) => {
    await llenarFormulario(page, { nombre: 'Al', email: 'al@ejemplo.com' })
    await page.getByRole('button', { name: 'Agregar usuario' }).click()

    await expect(page.getByText('El nombre debe tener al menos 3 caracteres')).toBeVisible()
    await expect(page.getByText('No hay usuarios todavía')).toBeVisible()
  })

  test('rechaza un email duplicado', async ({ page }) => {
    await agregarUsuario(page, { nombre: 'Ana Pérez', email: 'ana@ejemplo.com' })

    await llenarFormulario(page, { nombre: 'Otra Ana', email: 'ana@ejemplo.com' })
    await page.getByRole('button', { name: 'Agregar usuario' }).click()

    await expect(page.getByText('Ya existe un usuario con el email ana@ejemplo.com')).toBeVisible()
    await expect(filaDe(page, 'Otra Ana')).toHaveCount(0)
  })

  test('edita un usuario existente', async ({ page }) => {
    await agregarUsuario(page, { nombre: 'Ana Pérez', email: 'ana@ejemplo.com' })

    await page.getByRole('button', { name: 'Editar «Ana Pérez»' }).click()
    await expect(page.getByRole('form', { name: 'Editar usuario' })).toBeVisible()
    await expect(campo(page, 'Nombre')).toHaveValue('Ana Pérez')
    await expect(campo(page, 'Email')).toHaveValue('ana@ejemplo.com')

    await campo(page, 'Nombre').fill('Ana María Pérez')
    await elegirRol(page, 'Editor')
    await page.getByRole('button', { name: 'Guardar cambios' }).click()

    await expect(page.getByText('Usuario actualizado')).toBeVisible()
    const fila = filaDe(page, 'Ana María Pérez')
    await expect(fila).toContainText('editor')
    await expect(page.getByRole('form', { name: 'Nuevo usuario' })).toBeVisible()
  })

  test('cancela la edición sin guardar cambios', async ({ page }) => {
    await agregarUsuario(page, { nombre: 'Ana Pérez', email: 'ana@ejemplo.com' })

    await page.getByRole('button', { name: 'Editar «Ana Pérez»' }).click()
    await campo(page, 'Nombre').fill('Nombre cambiado')
    await page.getByRole('button', { name: 'Cancelar' }).click()

    await expect(page.getByRole('form', { name: 'Nuevo usuario' })).toBeVisible()
    await expect(campo(page, 'Nombre')).toHaveValue('')
    await expect(filaDe(page, 'Ana Pérez')).toBeVisible()
    await expect(filaDe(page, 'Nombre cambiado')).toHaveCount(0)
  })

  test('activa y desactiva un usuario', async ({ page }) => {
    await agregarUsuario(page, { nombre: 'Ana Pérez', email: 'ana@ejemplo.com' })
    await agregarUsuario(page, { nombre: 'Beto Ruiz', email: 'beto@ejemplo.com' })
    await expect(page.getByText('2 activos de 2')).toBeVisible()

    const interruptor = page.getByRole('switch', { name: 'Desactivar a «Ana Pérez»' })
    await expect(interruptor).toBeChecked()
    await interruptor.click()

    await expect(page.getByRole('switch', { name: 'Activar a «Ana Pérez»' })).not.toBeChecked()
    await expect(page.getByText('1 activo de 2')).toBeVisible()
  })

  test('elimina un usuario tras confirmar', async ({ page }) => {
    await agregarUsuario(page, { nombre: 'Ana Pérez', email: 'ana@ejemplo.com' })

    await page.getByRole('button', { name: 'Eliminar «Ana Pérez»' }).click()
    await expect(page.getByText('¿Eliminar este usuario?')).toBeVisible()
    await page.getByRole('button', { name: 'Eliminar', exact: true }).click()

    await expect(page.getByText('Usuario eliminado')).toBeVisible()
    await expect(page.getByText('No hay usuarios todavía')).toBeVisible()
  })

  test('no elimina si se cancela la confirmación', async ({ page }) => {
    await agregarUsuario(page, { nombre: 'Ana Pérez', email: 'ana@ejemplo.com' })

    await page.getByRole('button', { name: 'Eliminar «Ana Pérez»' }).click()
    await page.getByRole('tooltip').getByRole('button', { name: 'Cancelar' }).click()

    await expect(filaDe(page, 'Ana Pérez')).toBeVisible()
  })
})
