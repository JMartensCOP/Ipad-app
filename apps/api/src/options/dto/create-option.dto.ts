import { IsString, IsOptional, IsBoolean, IsInt } from 'class-validator';

export class CreateOptionDto {
  @IsString()
  value: string;

  @IsString()
  @IsOptional()
  label?: string;

  @IsBoolean()
  @IsOptional()
  active?: boolean;

  @IsInt()
  @IsOptional()
  sortOrder?: number;
}
