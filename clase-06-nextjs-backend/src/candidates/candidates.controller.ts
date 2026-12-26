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
  updateCandidateSchema,
  createCandidateSchema,
  listCandidatesSchema,
  type UpdateCandidateDto,
  type CreateCandidateDto,
  type ListCandidatesDto,
} from './candidates.dto.js';
import { CandidatesService } from './candidates.service.js';

@Controller('candidates')
export class CandidatesController {
  constructor(private readonly candidates: CandidatesService) {}

  @Post()
  create(@Body({ schema: createCandidateSchema }) dto: CreateCandidateDto) {
    return this.candidates.create(dto);
  }

  @Get()
  list(@Query({ schema: listCandidatesSchema }) query: ListCandidatesDto) {
    return this.candidates.list(query);
  }

  @Get(':id')
  findOne(@Param('id', { schema: objectId }) id: string) {
    return this.candidates.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: objectId }) id: string,
    @Body({ schema: updateCandidateSchema }) dto: UpdateCandidateDto,
  ) {
    return this.candidates.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', { schema: objectId }) id: string) {
    return this.candidates.remove(id);
  }
}
