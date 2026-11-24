import { CreateProjectImageDto } from '@/modules/project-images/dtos/create-project-image.dto';
import { QueryProjectImageDto } from '@/modules/project-images/dtos/query-project-image.dto';
import { UpdateProjectImageDto } from '@/modules/project-images/dtos/update-project-image.dto';
import { ProjectImagesService } from '@/modules/project-images/project-image.service';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

@Controller('project-images')
export class ProjectImagesController {
  constructor(private readonly projectImagesService: ProjectImagesService) {}

  @Post()
  async create(@Body() projectImage: CreateProjectImageDto) {
    return this.projectImagesService.create(projectImage);
  }

  @Get()
  async query(@Query() query: QueryProjectImageDto) {
    return this.projectImagesService.query(query);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.projectImagesService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() projectImage: UpdateProjectImageDto,
  ) {
    return this.projectImagesService.update(id, projectImage);
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.projectImagesService.delete(id);
  }
}

export { ProjectImagesController as ProjectImageController };
