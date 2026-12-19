import type { FormRule } from 'antd'
import type { ZodType } from 'zod'

/** Convierte un campo del schema de zod en una regla de validación de antd. */
export function reglaZod(schema: ZodType): FormRule {
  return {
    validator: async (_, value) => {
      const resultado = schema.safeParse(value ?? '')
      if (!resultado.success) throw new Error(resultado.error.issues[0]?.message)
    },
  }
}
