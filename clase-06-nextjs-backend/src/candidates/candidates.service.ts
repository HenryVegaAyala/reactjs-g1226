import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { isDuplicateKey } from '../common/mongoose.js';
import { paginate, type Page } from '../common/pagination.js';
import { Application } from '../applications/application.schema.js';
import { Candidate, type CandidateDocument } from './candidate.schema.js';
import type {
  UpdateCandidateDto,
  CreateCandidateDto,
  ListCandidatesDto,
} from './candidates.dto.js';

@Injectable()
export class CandidatesService {
  constructor(
    @InjectModel(Candidate.name)
    private readonly candidates: Model<Candidate>,
    @InjectModel(Application.name)
    private readonly applications: Model<Application>,
  ) {}

  async create(dto: CreateCandidateDto): Promise<CandidateDocument> {
    try {
      return await this.candidates.create(dto);
    } catch (error) {
      throw translateError(error);
    }
  }

  async list({
    limit,
    cursor,
  }: ListCandidatesDto): Promise<Page<CandidateDocument>> {
    const found = await this.candidates
      .find(cursor ? { _id: { $lt: cursor } } : {})
      .sort({ _id: -1 })
      .limit(limit + 1);
    return paginate(found, limit);
  }

  async findOne(id: string): Promise<CandidateDocument> {
    return (await this.candidates.findById(id)) ?? notFound();
  }

  async update(
    id: string,
    changes: UpdateCandidateDto,
  ): Promise<CandidateDocument> {
    try {
      const candidate = await this.candidates.findByIdAndUpdate(
        id,
        { $set: changes },
        { returnDocument: 'after', runValidators: true },
      );
      return candidate ?? notFound();
    } catch (error) {
      throw translateError(error);
    }
  }

  async remove(id: string): Promise<void> {
    if (await this.applications.exists({ candidate: id })) {
      throw new ConflictException(
        'The candidate has applications; delete them first',
      );
    }
    const { deletedCount } = await this.candidates.deleteOne({ _id: id });
    if (deletedCount === 0) notFound();
  }
}

function notFound(): never {
  throw new NotFoundException('Candidate not found');
}

function translateError(error: unknown): unknown {
  return isDuplicateKey(error)
    ? new ConflictException('A candidate with that email already exists')
    : error;
}
