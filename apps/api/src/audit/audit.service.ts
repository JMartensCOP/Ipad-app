import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async getLogs(deviceId?: string, userId?: string, limit = 100) {
    return this.prisma.auditLog.findMany({
      where: {
        ...(deviceId && { deviceId }),
        ...(userId && { userId }),
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
          },
        },
        device: {
          select: {
            id: true,
            rgCode: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });
  }
}
