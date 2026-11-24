import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateProjectImageDto {
  @IsString()
  @IsNotEmpty()
  url!: string;

  @IsInt()
  @Min(0)
  sortOrder!: number;

  @IsInt()
  @Min(1)
  projectId!: number;
}
