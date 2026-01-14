import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDeviceDto } from './dto/create-device.dto';
import { UpdateDeviceDto } from './dto/update-device.dto';

@Injectable()
export class DevicesService {
  constructor(private prisma: PrismaService) {}

  async findByRgCode(rgCode: string) {
    const device = await this.prisma.device.findUnique({
      where: { rgCode },
      include: {
        damages: {
          include: {
            damageCode: true,
          },
        },
      },
    });

    if (!device) {
      throw new NotFoundException(`Device with RG code ${rgCode} not found`);
    }

    return {
      ...device,
      damageCodes: device.damages.map((d) => d.damageCode.code),
    };
  }

  async create(createDeviceDto: CreateDeviceDto, userId: string) {
    // Check if RG code already exists
    const existing = await this.prisma.device.findUnique({
      where: { rgCode: createDeviceDto.rgCode },
    });

    if (existing) {
      throw new ConflictException(
        `Device with RG code ${createDeviceDto.rgCode} already exists`,
      );
    }

    const { damageCodes, ...deviceData } = createDeviceDto;

    // Create device first
    const device = await this.prisma.device.create({
      data: deviceData,
    });

    // Then create damage code relations if provided
    if (damageCodes && damageCodes.length > 0) {
      const damageCodeRecords = await Promise.all(
        damageCodes.map((code) =>
          this.prisma.damageCode.findUnique({ where: { code } }),
        ),
      );

      await this.prisma.deviceDamage.createMany({
        data: damageCodeRecords
          .filter((dc) => dc !== null)
          .map((dc) => ({
            deviceId: device.id,
            damageCodeId: dc!.id,
          })),
      });
    }

    // Reload with relations
    const deviceWithDamages = await this.prisma.device.findUnique({
      where: { id: device.id },
      include: {
        damages: {
          include: {
            damageCode: true,
          },
        },
      },
    });

    // Create audit log
    await this.prisma.auditLog.create({
      data: {
        userId,
        deviceId: device.id,
        action: 'create',
        details: JSON.stringify(deviceData),
      },
    });

    return {
      ...deviceWithDamages!,
      damageCodes: deviceWithDamages!.damages.map((d) => d.damageCode.code),
    };
  }

  async update(
    rgCode: string,
    updateDeviceDto: UpdateDeviceDto,
    userId: string,
  ) {
    const device = await this.prisma.device.findUnique({
      where: { rgCode },
    });

    if (!device) {
      throw new NotFoundException(`Device with RG code ${rgCode} not found`);
    }

    const { damageCodes, ...deviceData } = updateDeviceDto;

    // Update device
    const updated = await this.prisma.device.update({
      where: { rgCode },
      data: {
        ...deviceData,
      },
      include: {
        damages: {
          include: {
            damageCode: true,
          },
        },
      },
    });

    // Update damage codes if provided
    if (damageCodes !== undefined) {
      // Delete existing
      await this.prisma.deviceDamage.deleteMany({
        where: { deviceId: device.id },
      });

      // Create new
      if (damageCodes.length > 0) {
        const damageCodeRecords = await Promise.all(
          damageCodes.map((code) =>
            this.prisma.damageCode.findUnique({ where: { code } }),
          ),
        );

        await this.prisma.deviceDamage.createMany({
          data: damageCodeRecords
            .filter((dc) => dc !== null)
            .map((dc) => ({
              deviceId: device.id,
              damageCodeId: dc!.id,
            })),
        });
      }

      // Reload with updated damages
      const reloaded = await this.prisma.device.findUnique({
        where: { rgCode },
        include: {
          damages: {
            include: {
              damageCode: true,
            },
          },
        },
      });

      // Create audit log
      await this.prisma.auditLog.create({
        data: {
          userId,
          deviceId: device.id,
          action: 'update',
          details: JSON.stringify({ ...deviceData, damageCodes }),
        },
      });

      return {
        ...reloaded,
        damageCodes: reloaded.damages.map((d) => d.damageCode.code),
      };
    }

    // Create audit log
    await this.prisma.auditLog.create({
      data: {
        userId,
        deviceId: device.id,
        action: 'update',
        details: JSON.stringify(deviceData),
      },
    });

    return {
      ...updated,
      damageCodes: updated.damages.map((d) => d.damageCode.code),
    };
  }

  async logPrint(rgCode: string, userId: string) {
    const device = await this.prisma.device.findUnique({
      where: { rgCode },
    });

    if (!device) {
      throw new NotFoundException(`Device with RG code ${rgCode} not found`);
    }

    await this.prisma.auditLog.create({
      data: {
        userId,
        deviceId: device.id,
        action: 'print',
      },
    });

    return { success: true };
  }
}
