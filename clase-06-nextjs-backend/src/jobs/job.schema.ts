import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';
import { baseSchemaOptions } from '../common/mongoose.js';

export const WORK_MODES = ['onsite', 'remote', 'hybrid'] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const JOB_STATUSES = ['draft', 'published', 'closed'] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const CURRENCIES = ['PEN', 'USD'] as const;
export type Currency = (typeof CURRENCIES)[number];

@Schema({ ...baseSchemaOptions, collection: 'jobs' })
export class Job {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  company: string;

  @Prop({ required: true })
  location: string;

  @Prop({ type: String, required: true, enum: WORK_MODES })
  workMode: WorkMode;

  /** Monthly salary. */
  @Prop({ min: 0 })
  salary?: number;

  @Prop({ type: String, enum: CURRENCIES, default: 'PEN' })
  currency: Currency;

  @Prop({ type: [String], default: [] })
  requirements: string[];

  /** Only changes when the job is published or closed. */
  @Prop({
    type: String,
    required: true,
    enum: JOB_STATUSES,
    default: 'draft',
  })
  status: JobStatus;

  @Prop()
  publishedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

export type JobDocument = HydratedDocument<Job>;
export const JobSchema = SchemaFactory.createForClass(Job);

JobSchema.index({ status: 1, _id: -1 });
