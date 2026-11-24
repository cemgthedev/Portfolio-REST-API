jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));

import { ProjectImage } from '@/entities/project-image';
import { CreateProjectImageDto } from '@/modules/project-images/dtos/create-project-image.dto';
import { QueryProjectImageDto } from '@/modules/project-images/dtos/query-project-image.dto';
import { UpdateProjectImageDto } from '@/modules/project-images/dtos/update-project-image.dto';
import { ProjectImagesService } from '@/modules/project-images/project-image.service';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { DeleteResult, Repository, SelectQueryBuilder } from 'typeorm';

describe('ProjectImagesService', () => {
  let service: ProjectImagesService;
  let repository: jest.Mocked<
    Pick<
      Repository<ProjectImage>,
      'findOne' | 'create' | 'save' | 'delete' | 'createQueryBuilder'
    >
  >;
  let queryBuilder: jest.Mocked<
    Pick<SelectQueryBuilder<ProjectImage>, 'andWhere' | 'getMany'>
  >;

  const projectImageDto: CreateProjectImageDto = {
    url: 'https://example.com/images/portfolio.png',
    sortOrder: 0,
    projectId: 1,
  };

  const projectImage: ProjectImage = {
    id: 1,
    ...projectImageDto,
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
  };

  beforeEach(() => {
    queryBuilder = {
      andWhere: jest.fn().mockReturnThis(),
      getMany: jest.fn(),
    };

    repository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
    } as unknown as typeof repository;

    service = new ProjectImagesService(
      repository as unknown as Repository<ProjectImage>,
    );
  });

  describe('create', () => {
    it('creates a project image', async () => {
      repository.findOne.mockResolvedValue(null);
      repository.create.mockReturnValue(projectImage);
      repository.save.mockResolvedValue(projectImage);

      await expect(service.create(projectImageDto)).resolves.toEqual(
        projectImage,
      );
      expect(repository.findOne).toHaveBeenCalledWith({
        where: {
          url: projectImageDto.url,
          projectId: projectImageDto.projectId,
        },
      });
      expect(repository.create).toHaveBeenCalledWith(projectImageDto);
      expect(repository.save).toHaveBeenCalledWith(projectImage);
    });

    it('rejects duplicate image URLs within the same project', async () => {
      repository.findOne.mockResolvedValue(projectImage);

      await expect(service.create(projectImageDto)).rejects.toThrow(
        new ConflictException('A imagem já foi cadastrada'),
      );
      expect(repository.create).not.toHaveBeenCalled();
      expect(repository.save).not.toHaveBeenCalled();
    });
  });

  describe('query', () => {
    it('applies each supplied filter, including a zero sort order', async () => {
      const filters: QueryProjectImageDto = {
        url: 'portfolio',
        sortOrder: 0,
        projectId: 1,
      };
      queryBuilder.getMany.mockResolvedValue([projectImage]);

      await expect(service.query(filters)).resolves.toEqual([projectImage]);
      expect(repository.createQueryBuilder).toHaveBeenCalledWith(
        'projectImage',
      );
      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'projectImage.url ILIKE :url',
        { url: '%portfolio%' },
      );
      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'projectImage.sortOrder = :sortOrder',
        { sortOrder: 0 },
      );
      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'projectImage.projectId = :projectId',
        { projectId: 1 },
      );
    });

    it('queries without filters', async () => {
      queryBuilder.getMany.mockResolvedValue([]);

      await expect(service.query({})).resolves.toEqual([]);
      expect(queryBuilder.andWhere).not.toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('finds an image by id', async () => {
      repository.findOne.mockResolvedValue(projectImage);

      await expect(service.findOne(projectImage.id)).resolves.toEqual(
        projectImage,
      );
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: projectImage.id },
      });
    });

    it('throws when the image does not exist', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(
        new NotFoundException('A imagem do projeto não foi encontrada'),
      );
    });
  });

  describe('update', () => {
    it('updates an image', async () => {
      const updateDto: UpdateProjectImageDto = { sortOrder: 2 };
      repository.findOne.mockResolvedValue(projectImage);
      repository.save.mockResolvedValue({ ...projectImage, ...updateDto });

      await expect(service.update(projectImage.id, updateDto)).resolves.toEqual(
        { ...projectImage, ...updateDto },
      );
      expect(repository.save).toHaveBeenCalledWith({
        ...projectImage,
        ...updateDto,
      });
    });

    it('does not save when the image does not exist', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.update(99, { sortOrder: 2 })).rejects.toThrow(
        new NotFoundException('A imagem do projeto não foi encontrada'),
      );
      expect(repository.save).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('deletes an existing image', async () => {
      repository.findOne.mockResolvedValue(projectImage);
      repository.delete.mockResolvedValue({ affected: 1 } as DeleteResult);

      await expect(service.delete(projectImage.id)).resolves.toBeUndefined();
      expect(repository.delete).toHaveBeenCalledWith(projectImage.id);
    });

    it('throws when the image does not exist', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.delete(99)).rejects.toThrow(
        new NotFoundException('A imagem do projeto não foi encontrada'),
      );
      expect(repository.delete).not.toHaveBeenCalled();
    });

    it('throws when the image could not be deleted', async () => {
      repository.findOne.mockResolvedValue(projectImage);
      repository.delete.mockResolvedValue({ affected: 0 } as DeleteResult);

      await expect(service.delete(projectImage.id)).rejects.toThrow(
        new ConflictException('Falha ao remover imagem do projeto'),
      );
    });
  });
});
