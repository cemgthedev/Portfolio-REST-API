import 'reflect-metadata';

jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));

jest.mock('@nestjs/mapped-types', () => ({
  PartialType: (classReference: new (...args: never[]) => object) =>
    class extends classReference {},
}));

import { ProjectImage } from '@/entities/project-image';
import { CreateProjectImageDto } from '@/modules/project-images/dtos/create-project-image.dto';
import { QueryProjectImageDto } from '@/modules/project-images/dtos/query-project-image.dto';
import { UpdateProjectImageDto } from '@/modules/project-images/dtos/update-project-image.dto';
import { ProjectImagesController } from '@/modules/project-images/project-image.controller';
import { ProjectImagesService } from '@/modules/project-images/project-image.service';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';

type ProjectImagesServiceMock = jest.Mocked<
  Pick<
    ProjectImagesService,
    'create' | 'query' | 'findOne' | 'update' | 'delete'
  >
>;

describe('ProjectImagesController', () => {
  let controller: ProjectImagesController;
  let projectImagesService: ProjectImagesServiceMock;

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

  beforeEach(async () => {
    projectImagesService = {
      create: jest.fn(),
      query: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [ProjectImagesController],
      providers: [
        { provide: ProjectImagesService, useValue: projectImagesService },
      ],
    }).compile();

    controller = moduleRef.get(ProjectImagesController);
  });

  describe('create', () => {
    it('passes the image data to the service', async () => {
      projectImagesService.create.mockResolvedValue(projectImage);

      await expect(controller.create(projectImageDto)).resolves.toEqual(
        projectImage,
      );
      expect(projectImagesService.create).toHaveBeenCalledWith(projectImageDto);
    });

    it('propagates duplicate image conflicts', async () => {
      const error = new ConflictException('A imagem já foi cadastrada');
      projectImagesService.create.mockRejectedValue(error);

      await expect(controller.create(projectImageDto)).rejects.toBe(error);
    });
  });

  describe('query', () => {
    it('passes filters to the service', async () => {
      const filters: QueryProjectImageDto = {
        url: 'portfolio',
        sortOrder: 0,
        projectId: 1,
      };
      projectImagesService.query.mockResolvedValue([projectImage]);

      await expect(controller.query(filters)).resolves.toEqual([projectImage]);
      expect(projectImagesService.query).toHaveBeenCalledWith(filters);
    });

    it('propagates query errors', async () => {
      const error = new Error('Falha ao consultar imagens');
      projectImagesService.query.mockRejectedValue(error);

      await expect(controller.query({})).rejects.toBe(error);
    });
  });

  describe('findOne', () => {
    it('passes the image id to the service', async () => {
      projectImagesService.findOne.mockResolvedValue(projectImage);

      await expect(controller.findOne(projectImage.id)).resolves.toEqual(
        projectImage,
      );
      expect(projectImagesService.findOne).toHaveBeenCalledWith(
        projectImage.id,
      );
    });

    it('propagates not found errors', async () => {
      const error = new NotFoundException(
        'A imagem do projeto não foi encontrada',
      );
      projectImagesService.findOne.mockRejectedValue(error);

      await expect(controller.findOne(99)).rejects.toBe(error);
    });
  });

  describe('update', () => {
    it('passes the image id and update data to the service', async () => {
      const updateDto: UpdateProjectImageDto = { sortOrder: 2 };
      const updatedProjectImage = { ...projectImage, ...updateDto };
      projectImagesService.update.mockResolvedValue(updatedProjectImage);

      await expect(
        controller.update(projectImage.id, updateDto),
      ).resolves.toEqual(updatedProjectImage);
      expect(projectImagesService.update).toHaveBeenCalledWith(
        projectImage.id,
        updateDto,
      );
    });

    it('propagates not found errors', async () => {
      const error = new NotFoundException(
        'A imagem do projeto não foi encontrada',
      );
      projectImagesService.update.mockRejectedValue(error);

      await expect(controller.update(99, { sortOrder: 2 })).rejects.toBe(error);
    });
  });

  describe('delete', () => {
    it('passes the image id to the service', async () => {
      projectImagesService.delete.mockResolvedValue(undefined);

      await expect(controller.delete(projectImage.id)).resolves.toBeUndefined();
      expect(projectImagesService.delete).toHaveBeenCalledWith(projectImage.id);
    });

    it('propagates not found errors', async () => {
      const error = new NotFoundException(
        'A imagem do projeto não foi encontrada',
      );
      projectImagesService.delete.mockRejectedValue(error);

      await expect(controller.delete(99)).rejects.toBe(error);
    });

    it('propagates delete conflicts', async () => {
      const error = new ConflictException('Falha ao remover imagem do projeto');
      projectImagesService.delete.mockRejectedValue(error);

      await expect(controller.delete(projectImage.id)).rejects.toBe(error);
    });
  });
});
