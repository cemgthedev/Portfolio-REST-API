import { ConflictExceptionFilter } from '@/study/filters/conflict.filter';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import process from 'process';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // remove chaves que não existem no DTO
      forbidNonWhitelisted: true, // retorna erro se tiverem chaves que não existem no DTO
      transform: true,
    }),
  );
  app.useGlobalFilters(new ConflictExceptionFilter());

  // swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Portfólio')
    .setDescription('API de portfólio')
    .setVersion('1.0')
    .addTag('portfolio')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, documentFactory);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
