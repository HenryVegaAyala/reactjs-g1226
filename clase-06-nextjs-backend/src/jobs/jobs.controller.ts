import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { objectId } from '../common/validation.js';
import {
  updateJobSchema,
  createJobSchema,
  listJobsSchema,
  type UpdateJobDto,
  type CreateJobDto,
  type ListJobsDto,
} from './jobs.dto.js';
import { JobsService } from './jobs.service.js';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  @Post()
  create(@Body({ schema: createJobSchema }) dto: CreateJobDto) {
    return this.jobs.create(dto);
  }

  @Get()
  list(@Query({ schema: listJobsSchema }) query: ListJobsDto) {
    return this.jobs.list(query);
  }

  @Get(':id')
  findOne(@Param('id', { schema: objectId }) id: string) {
    return this.jobs.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: objectId }) id: string,
    @Body({ schema: updateJobSchema }) dto: UpdateJobDto,
  ) {
    return this.jobs.update(id, dto);
  }

  @Post(':id/publish')
  @HttpCode(200)
  publish(@Param('id', { schema: objectId }) id: string) {
    return this.jobs.publish(id);
  }

  @Post(':id/close')
  @HttpCode(200)
  close(@Param('id', { schema: objectId }) id: string) {
    return this.jobs.close(id);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', { schema: objectId }) id: string) {
    return this.jobs.remove(id);
  }
}
