import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOptionDto } from './dto/create-option.dto';
import { UpdateOptionDto } from './dto/update-option.dto';

@Injectable()
export class OptionsService {
  constructor(private prisma: PrismaService) {}

  async getCategories() {
    return this.prisma.optionCategory.findMany({
      include: {
        options: {
          where: { active: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });
  }

  async getCategory(categoryName: string) {
    const category = await this.prisma.optionCategory.findUnique({
      where: { name: categoryName },
      include: {
        options: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!category) {
      throw new NotFoundException(`Category ${categoryName} not found`);
    }

    return category;
  }

  async createOption(categoryName: string, createOptionDto: CreateOptionDto) {
    const category = await this.prisma.optionCategory.findUnique({
      where: { name: categoryName },
    });

    if (!category) {
      throw new NotFoundException(`Category ${categoryName} not found`);
    }

    return this.prisma.option.create({
      data: {
        ...createOptionDto,
        categoryId: category.id,
        label: createOptionDto.label || createOptionDto.value,
        active: createOptionDto.active ?? true,
        sortOrder: createOptionDto.sortOrder ?? 0,
      },
    });
  }

  async updateOption(
    categoryName: string,
    optionId: string,
    updateOptionDto: UpdateOptionDto,
  ) {
    const category = await this.prisma.optionCategory.findUnique({
      where: { name: categoryName },
    });

    if (!category) {
      throw new NotFoundException(`Category ${categoryName} not found`);
    }

    const option = await this.prisma.option.findUnique({
      where: { id: optionId },
    });

    if (!option || option.categoryId !== category.id) {
      throw new NotFoundException(
        `Option not found in category ${categoryName}`,
      );
    }

    return this.prisma.option.update({
      where: { id: optionId },
      data: updateOptionDto,
    });
  }

  async deleteOption(categoryName: string, optionId: string) {
    const category = await this.prisma.optionCategory.findUnique({
      where: { name: categoryName },
    });

    if (!category) {
      throw new NotFoundException(`Category ${categoryName} not found`);
    }

    const option = await this.prisma.option.findUnique({
      where: { id: optionId },
    });

    if (!option || option.categoryId !== category.id) {
      throw new NotFoundException(
        `Option not found in category ${categoryName}`,
      );
    }

    return this.prisma.option.delete({
      where: { id: optionId },
    });
  }

  // Damage codes
  async getDamageCodes() {
    return this.prisma.damageCode.findMany({
      orderBy: { sortOrder: 'asc' },
    });
  }

  async createDamageCode(data: {
    code: string;
    name?: string;
    active?: boolean;
    sortOrder?: number;
  }) {
    return this.prisma.damageCode.create({
      data: {
        code: data.code,
        name: data.name || data.code,
        active: data.active ?? true,
        sortOrder: data.sortOrder ?? 0,
      },
    });
  }

  async updateDamageCode(
    id: string,
    data: { name?: string; active?: boolean; sortOrder?: number },
  ) {
    return this.prisma.damageCode.update({
      where: { id },
      data,
    });
  }

  async deleteDamageCode(id: string) {
    return this.prisma.damageCode.delete({
      where: { id },
    });
  }
}
