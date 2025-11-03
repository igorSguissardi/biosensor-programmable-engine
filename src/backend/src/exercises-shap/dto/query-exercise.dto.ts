import { Transform } from 'class-transformer';
import { IsBooleanString, IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class QueryExerciseDto {
  @IsOptional()
  @IsString()
  search?: string; 

  @IsOptional()
  @IsString()
  grip?: string;

  @IsOptional()
  @IsBooleanString()
  active?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  pageSize?: number = 10;
}
