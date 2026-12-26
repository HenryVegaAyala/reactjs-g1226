import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import {
  Schema as MongooseSchema,
  type HydratedDocument,
  type Types,
} from 'mongoose';
import { baseSchemaOptions } from '../common/mongoose.js';

export const APPLICATION_STATUSES = [
  'received',
  'in_review',
  'interview',
  'hired',
  'rejected',
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

@Schema({ ...baseSchemaOptions, collection: 'applications' })
export class Application {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Candidate',
    required: true,
  })
  candidate: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Job', required: true })
  job: Types.ObjectId;

  @Prop()
  message?: string;

  @Prop({
    type: String,
    required: true,
    enum: APPLICATION_STATUSES,
    default: 'received',
  })
  status: ApplicationStatus;

  createdAt: Date;
  updatedAt: Date;
}

export type ApplicationDocument = HydratedDocument<Application>;
export const ApplicationSchema = SchemaFactory.createForClass(Application);

// A candidate can apply to each job only once.
ApplicationSchema.index({ candidate: 1, job: 1 }, { unique: true });
ApplicationSchema.index({ job: 1, _id: -1 });
