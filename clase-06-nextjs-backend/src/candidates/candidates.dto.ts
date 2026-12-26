import { z } from 'zod';
import { hasChanges, pagination } from '../common/validation.js';

const firstName = z.string().trim().min(1).max(100);
const lastName = z.string().trim().min(1).max(100);
// Lowercased, so the unique index treats Ana@x.com and ana@x.com as the same.
const email = z.string().trim().toLowerCase().pipe(z.email());
const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ()-]{6,20}$/, 'Invalid phone number');
const cvUrl = z.url({ protocol: /^https?$/ });
const skills = z.array(z.string().trim().min(1).max(50)).max(50);

export const createCandidateSchema = z.object({
  firstName,
  lastName,
  email,
  phone: phone.optional(),
  cvUrl: cvUrl.optional(),
  skills: skills.default([]),
});
export type CreateCandidateDto = z.infer<typeof createCandidateSchema>;

// Not createCandidateSchema.partial(): it would keep the default and clear skills.
export const updateCandidateSchema = z
  .object({ firstName, lastName, email, phone, cvUrl, skills })
  .partial()
  .refine(hasChanges, 'No fields to update');
export type UpdateCandidateDto = z.infer<typeof updateCandidateSchema>;

export const listCandidatesSchema = z.strictObject({ ...pagination });
export type ListCandidatesDto = z.infer<typeof listCandidatesSchema>;
