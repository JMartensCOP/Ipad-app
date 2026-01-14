import { PartialType } from '@nestjs/mapped-types';
import { CreateDeviceDto } from './create-device.dto';
import { IsArray, IsOptional, IsString } from 'class-validator';

export class UpdateDeviceDto extends PartialType(CreateDeviceDto) {
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  damageCodes?: string[];
}
