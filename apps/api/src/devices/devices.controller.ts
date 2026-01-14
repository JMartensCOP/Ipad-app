import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { DevicesService } from './devices.service';
import { CreateDeviceDto } from './dto/create-device.dto';
import { UpdateDeviceDto } from './dto/update-device.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/user.decorator';
import { UserRole } from '@prisma/client';

@Controller('devices')
@UseGuards(JwtAuthGuard)
export class DevicesController {
  constructor(private devicesService: DevicesService) {}

  @Get(':rg')
  @UseGuards(RolesGuard)
  @Roles(UserRole.viewer, UserRole.operator, UserRole.admin)
  async findByRgCode(@Param('rg') rg: string) {
    return this.devicesService.findByRgCode(rg);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.operator, UserRole.admin)
  async create(
    @Body() createDeviceDto: CreateDeviceDto,
    @CurrentUser() user: any,
  ) {
    return this.devicesService.create(createDeviceDto, user.userId);
  }

  @Patch(':rg')
  @UseGuards(RolesGuard)
  @Roles(UserRole.operator, UserRole.admin)
  async update(
    @Param('rg') rg: string,
    @Body() updateDeviceDto: UpdateDeviceDto,
    @CurrentUser() user: any,
  ) {
    return this.devicesService.update(rg, updateDeviceDto, user.userId);
  }

  @Post(':rg/print')
  @UseGuards(RolesGuard)
  @Roles(UserRole.operator, UserRole.admin)
  async logPrint(@Param('rg') rg: string, @CurrentUser() user: any) {
    return this.devicesService.logPrint(rg, user.userId);
  }
}
