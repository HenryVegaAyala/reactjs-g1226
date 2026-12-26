import { z } from 'zod';
import { hasChanges, pagination } from '../common/validation.js';
import { JOB_STATUSES, WORK_MODES, CURRENCIES } from './job.schema.js';

const title = z.string().trim().min(1).max(150);
const description = z.string().trim().min(1).max(5000);
const company = z.string().trim().min(1).max(150);
const location = z.string().trim().min(1).max(150);
const workMode = z.enum(WORK_MODES);
const salary = z.number().nonnegative();
const currency = z.enum(CURRENCIES);
const requirements = z.array(z.string().trim().min(1).max(200)).max(50);

export const createJobSchema = z.object({
  title,
  description,
  company,
  location,
  workMode,
  salary: salary.optional(),
  currency: currency.default('PEN'),
  requirements: requirements.default([]),
});
export type CreateJobDto = z.infer<typeof createJobSchema>;

export const updateJobSchema = z
  .object({
    title,
    description,
    company,
    location,
    workMode,
    salary,
    currency,
    requirements,
  })
  .partial()
  .refine(hasChanges, 'No fields to update');
export type UpdateJobDto = z.infer<typeof updateJobSchema>;

export const listJobsSchema = z.strictObject({
  status: z.enum(JOB_STATUSES).optional(),
  ...pagination,
});
export type ListJobsDto = z.infer<typeof listJobsSchema>;
