import { ProjectImage } from '@/entities/project-image';
import { CreateProjectImageDto } from '@/modules/project-images/dtos/create-project-image.dto';
import { QueryProjectImageDto } from '@/modules/project-images/dtos/query-project-image.dto';
import { UpdateProjectImageDto } from '@/modules/project-images/dtos/update-project-image.dto';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class ProjectImagesService {
  constructor(
    @InjectRepository(ProjectImage)
    private readonly projectImagesRepository: Repository<ProjectImage>,
  ) {}

  async create(projectImage: CreateProjectImageDto): Promise<ProjectImage> {
    const existingProjectImage = await this.projectImagesRepository.findOne({
      where: { url: projectImage.url, projectId: projectImage.projectId },
    });

    if (existingProjectImage) {
      throw new ConflictException('A imagem já foi cadastrada');
    }

    const newProjectImage = this.projectImagesRepository.create(projectImage);
    return this.projectImagesRepository.save(newProjectImage);
  }

  async query(query: QueryProjectImageDto): Promise<ProjectImage[] | null> {
    const { url, sortOrder, projectId } = query;
    const queryBuilder =
      this.projectImagesRepository.createQueryBuilder('projectImage');

    if (url) {
      queryBuilder.andWhere('projectImage.url ILIKE :url', {
        url: `%${url}%`,
      });
    }

    if (sortOrder !== undefined) {
      queryBuilder.andWhere('projectImage.sortOrder = :sortOrder', {
        sortOrder,
      });
    }

    if (projectId !== undefined) {
      queryBuilder.andWhere('projectImage.projectId = :projectId', {
        projectId,
      });
    }

    return queryBuilder.getMany();
  }

  async findOne(id: number): Promise<ProjectImage> {
    const response = await this.projectImagesRepository.findOne({
      where: { id },
    });

    if (!response) {
      throw new NotFoundException('A imagem do projeto não foi encontrada');
    }

    return response;
  }

  async update(
    id: number,
    projectImage: UpdateProjectImageDto,
  ): Promise<ProjectImage> {
    const existingProjectImage = await this.findOne(id);
    Object.assign(existingProjectImage, projectImage);
    return this.projectImagesRepository.save(existingProjectImage);
  }

  async delete(id: number): Promise<void> {
    await this.findOne(id);

    const response = await this.projectImagesRepository.delete(id);

    if (!response.affected) {
      throw new ConflictException('Falha ao remover imagem do projeto');
    }
  }
}
