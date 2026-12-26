import { z } from 'zod';
import { objectId, pagination } from '../common/validation.js';
import { APPLICATION_STATUSES } from './application.schema.js';

const status = z.enum(APPLICATION_STATUSES);

export const createApplicationSchema = z.object({
  candidateId: objectId,
  jobId: objectId,
  message: z.string().trim().min(1).max(2000).optional(),
});
export type CreateApplicationDto = z.infer<typeof createApplicationSchema>;

export const updateStatusSchema = z.object({ status });
export type UpdateStatusDto = z.infer<typeof updateStatusSchema>;

export const listApplicationsSchema = z.strictObject({
  candidateId: objectId.optional(),
  jobId: objectId.optional(),
  status: status.optional(),
  ...pagination,
});
export type ListApplicationsDto = z.infer<typeof listApplicationsSchema>;
