import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';
import { baseSchemaOptions } from '../common/mongoose.js';

@Schema({ ...baseSchemaOptions, collection: 'candidates' })
export class Candidate {
  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  phone?: string;

  @Prop()
  cvUrl?: string;

  @Prop({ type: [String], default: [] })
  skills: string[];

  createdAt: Date;
  updatedAt: Date;
}

export type CandidateDocument = HydratedDocument<Candidate>;
export const CandidateSchema = SchemaFactory.createForClass(Candidate);
