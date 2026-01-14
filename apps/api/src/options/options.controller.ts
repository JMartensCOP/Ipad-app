import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { OptionsService } from './options.service';
import { CreateOptionDto } from './dto/create-option.dto';
import { UpdateOptionDto } from './dto/update-option.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('options')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.admin)
export class OptionsController {
  constructor(private optionsService: OptionsService) {}

  @Get()
  async getCategories() {
    return this.optionsService.getCategories();
  }

  @Get('damage-codes')
  async getDamageCodes() {
    return this.optionsService.getDamageCodes();
  }

  @Get(':category')
  async getCategory(@Param('category') category: string) {
    return this.optionsService.getCategory(category);
  }

  @Post(':category')
  async createOption(
    @Param('category') category: string,
    @Body() createOptionDto: CreateOptionDto,
  ) {
    return this.optionsService.createOption(category, createOptionDto);
  }

  @Patch(':category/:id')
  async updateOption(
    @Param('category') category: string,
    @Param('id') id: string,
    @Body() updateOptionDto: UpdateOptionDto,
  ) {
    return this.optionsService.updateOption(category, id, updateOptionDto);
  }

  @Delete(':category/:id')
  async deleteOption(
    @Param('category') category: string,
    @Param('id') id: string,
  ) {
    return this.optionsService.deleteOption(category, id);
  }

  @Post('damage-codes')
  async createDamageCode(
    @Body()
    data: {
      code: string;
      name?: string;
      active?: boolean;
      sortOrder?: number;
    },
  ) {
    return this.optionsService.createDamageCode(data);
  }

  @Patch('damage-codes/:id')
  async updateDamageCode(
    @Param('id') id: string,
    @Body() data: { name?: string; active?: boolean; sortOrder?: number },
  ) {
    return this.optionsService.updateDamageCode(id, data);
  }

  @Delete('damage-codes/:id')
  async deleteDamageCode(@Param('id') id: string) {
    return this.optionsService.deleteDamageCode(id);
  }
}
