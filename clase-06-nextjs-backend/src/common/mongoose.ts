import type { SchemaOptions } from 'mongoose';

/** Shared options: automatic timestamps, and `id` instead of `_id`/`__v` in JSON. */
export const baseSchemaOptions = {
  timestamps: true,
  versionKey: false,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      delete ret._id;
      return ret;
    },
  },
} satisfies SchemaOptions;

/** MongoDB unique index violation (E11000). */
export function isDuplicateKey(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 11000;
}
