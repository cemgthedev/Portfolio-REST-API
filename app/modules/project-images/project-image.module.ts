import { ProjectImage } from '@/entities/project-image';
import { ProjectImagesController } from '@/modules/project-images/project-image.controller';
import { ProjectImagesService } from '@/modules/project-images/project-image.service';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectImage])],
  controllers: [ProjectImagesController],
  providers: [ProjectImagesService],
  exports: [ProjectImagesService],
})
export class ProjectImagesModule {}
