import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model, QueryFilter } from 'mongoose';
import { PublicCacheService } from '../cache/public-cache.service.js';
import { paginate, type Page } from '../common/pagination.js';
import { Application } from '../applications/application.schema.js';
import { Job, type JobStatus, type JobDocument } from './job.schema.js';
import type { UpdateJobDto, CreateJobDto, ListJobsDto } from './jobs.dto.js';

@Injectable()
export class JobsService {
  constructor(
    @InjectModel(Job.name) private readonly jobs: Model<Job>,
    @InjectModel(Application.name)
    private readonly applications: Model<Application>,
    private readonly publicCache: PublicCacheService,
  ) {}

  /** Creates a draft. Drafts are not public, so there is no cache to clear. */
  create(dto: CreateJobDto): Promise<JobDocument> {
    return this.jobs.create(dto);
  }

  async list({
    status,
    limit,
    cursor,
  }: ListJobsDto): Promise<Page<JobDocument>> {
    const filter: QueryFilter<Job> = {};
    if (status) filter.status = status;
    if (cursor) filter._id = { $lt: cursor };
    const found = await this.jobs
      .find(filter)
      .sort({ _id: -1 })
      .limit(limit + 1);
    return paginate(found, limit);
  }

  async findOne(id: string): Promise<JobDocument> {
    return (await this.jobs.findById(id)) ?? notFound();
  }

  async update(id: string, changes: UpdateJobDto): Promise<JobDocument> {
    const job = await this.jobs.findByIdAndUpdate(
      id,
      { $set: changes },
      { returnDocument: 'after', runValidators: true },
    );
    if (!job) notFound();
    void this.publicCache.invalidateJobs();
    return job;
  }

  /** Publishes a draft or reopens a closed job. */
  publish(id: string): Promise<JobDocument> {
    return this.updateStatus(id, ['draft', 'closed'], {
      status: 'published',
      publishedAt: new Date(),
    });
  }

  close(id: string): Promise<JobDocument> {
    return this.updateStatus(id, ['published'], { status: 'closed' });
  }

  async remove(id: string): Promise<void> {
    if (await this.applications.exists({ job: id })) {
      throw new ConflictException(
        'The job has applications; close it instead of deleting it',
      );
    }
    const { deletedCount } = await this.jobs.deleteOne({ _id: id });
    if (deletedCount === 0) notFound();
    void this.publicCache.invalidateJobs();
  }

  // The source status is part of the filter, so the transition is atomic.
  private async updateStatus(
    id: string,
    from: JobStatus[],
    changes: Pick<Job, 'status' | 'publishedAt'>,
  ): Promise<JobDocument> {
    const job = await this.jobs.findOneAndUpdate(
      { _id: id, status: { $in: from } },
      { $set: changes },
      { returnDocument: 'after' },
    );
    if (job) {
      void this.publicCache.invalidateJobs();
      return job;
    }
    const current = await this.findOne(id);
    throw new ConflictException(
      `A ${current.status} job cannot become ${changes.status}`,
    );
  }
}

function notFound(): never {
  throw new NotFoundException('Job not found');
}
