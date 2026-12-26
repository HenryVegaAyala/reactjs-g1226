import { z } from 'zod';

export const objectId = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid id: expected 24 hex characters');

export const pagination = {
  limit: z.coerce.number().int().min(1).max(100).default(20),
  /** `nextCursor` from the previous page. */
  cursor: objectId.optional(),
};

/** For PATCH: requires at least one field. */
export const hasChanges = (dto: object) => Object.keys(dto).length > 0;
