import { CreateProjectImageDto } from '@/modules/project-images/dtos/create-project-image.dto';
import { PartialType } from '@nestjs/mapped-types';

export class UpdateProjectImageDto extends PartialType(CreateProjectImageDto) {}
