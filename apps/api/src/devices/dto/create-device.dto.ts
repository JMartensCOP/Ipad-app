import {
  IsString,
  IsInt,
  IsArray,
  IsOptional,
  Min,
  Max,
  ArrayMinSize,
} from 'class-validator';

export class CreateDeviceDto {
  @IsString()
  rgCode: string;

  @IsString()
  type: string;

  @IsInt()
  @Min(2)
  @Max(11)
  generation: number;

  @IsString()
  grading: string;

  @IsString()
  storage: string;

  @IsString()
  managementStatus: string;

  @IsString()
  supplier: string;

  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(0)
  @IsOptional()
  damageCodes?: string[];
}
