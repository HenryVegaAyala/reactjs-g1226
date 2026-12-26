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
  updateStatusSchema,
  createApplicationSchema,
  listApplicationsSchema,
  type UpdateStatusDto,
  type CreateApplicationDto,
  type ListApplicationsDto,
} from './applications.dto.js';
import { ApplicationsService } from './applications.service.js';

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applications: ApplicationsService) {}

  @Post()
  apply(@Body({ schema: createApplicationSchema }) dto: CreateApplicationDto) {
    return this.applications.apply(dto);
  }

  @Get()
  list(@Query({ schema: listApplicationsSchema }) query: ListApplicationsDto) {
    return this.applications.list(query);
  }

  @Get(':id')
  findOne(@Param('id', { schema: objectId }) id: string) {
    return this.applications.findOne(id);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', { schema: objectId }) id: string,
    @Body({ schema: updateStatusSchema }) dto: UpdateStatusDto,
  ) {
    return this.applications.updateStatus(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', { schema: objectId }) id: string) {
    return this.applications.remove(id);
  }
}
