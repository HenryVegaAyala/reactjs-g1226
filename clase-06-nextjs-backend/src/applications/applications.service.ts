import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types, type Model, type QueryFilter } from 'mongoose';
import { isDuplicateKey } from '../common/mongoose.js';
import { paginate, type Page } from '../common/pagination.js';
import { Job } from '../jobs/job.schema.js';
import { Candidate } from '../candidates/candidate.schema.js';
import { Application, type ApplicationDocument } from './application.schema.js';
import type {
  UpdateStatusDto,
  CreateApplicationDto,
  ListApplicationsDto,
} from './applications.dto.js';

/** Candidate and job data included with each application. */
const REFERENCES = [
  { path: 'candidate', select: 'firstName lastName email' },
  { path: 'job', select: 'title company status' },
];

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectModel(Application.name)
    private readonly applications: Model<Application>,
    @InjectModel(Candidate.name)
    private readonly candidates: Model<Candidate>,
    @InjectModel(Job.name) private readonly jobs: Model<Job>,
  ) {}

  async apply({
    candidateId,
    jobId,
    message,
  }: CreateApplicationDto): Promise<ApplicationDocument> {
    const [candidate, job] = await Promise.all([
      this.candidates.exists({ _id: candidateId }),
      this.jobs.findById(jobId).select('status'),
    ]);
    if (!candidate) throw new NotFoundException('Candidate not found');
    if (!job) throw new NotFoundException('Job not found');
    if (job.status !== 'published') {
      throw new ConflictException('The job is not open for applications');
    }

    try {
      const application = await this.applications.create({
        candidate: new Types.ObjectId(candidateId),
        job: new Types.ObjectId(jobId),
        message,
      });
      return await application.populate(REFERENCES);
    } catch (error) {
      if (isDuplicateKey(error)) {
        throw new ConflictException(
          'The candidate has already applied to this job',
        );
      }
      throw error;
    }
  }

  async list({
    candidateId,
    jobId,
    status,
    limit,
    cursor,
  }: ListApplicationsDto): Promise<Page<ApplicationDocument>> {
    const filter: QueryFilter<Application> = {};
    if (candidateId) filter.candidate = candidateId;
    if (jobId) filter.job = jobId;
    if (status) filter.status = status;
    if (cursor) filter._id = { $lt: cursor };
    const found = await this.applications
      .find(filter)
      .sort({ _id: -1 })
      .limit(limit + 1)
      .populate(REFERENCES);
    return paginate(found, limit);
  }

  async findOne(id: string): Promise<ApplicationDocument> {
    const application = await this.applications
      .findById(id)
      .populate(REFERENCES);
    return application ?? notFound();
  }

  async updateStatus(
    id: string,
    { status }: UpdateStatusDto,
  ): Promise<ApplicationDocument> {
    const application = await this.applications
      .findByIdAndUpdate(
        id,
        { $set: { status } },
        { returnDocument: 'after', runValidators: true },
      )
      .populate(REFERENCES);
    return application ?? notFound();
  }

  async remove(id: string): Promise<void> {
    const { deletedCount } = await this.applications.deleteOne({ _id: id });
    if (deletedCount === 0) notFound();
  }
}

function notFound(): never {
  throw new NotFoundException('Application not found');
}
