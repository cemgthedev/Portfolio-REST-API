import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class QueryProjectImageDto {
  @IsString()
  @IsOptional()
  url?: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  sortOrder?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  projectId?: number;
}
