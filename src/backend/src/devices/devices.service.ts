import { Injectable } from '@nestjs/common';
import { PostgresPrismaService } from '../prisma/postgres-prisma.service';
import { CreateDeviceDto } from './dto/create-device.dto';

/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */

type Device = {
  id: string;
  name: string;
  serial: string;
  firmwareVersion: string | null;
  connectionStatus: 'CONNECTED' | 'DISCONNECTED' | 'DEGRADED';
  batteryPercent: number | null;
  signalQuality: number | null;
  lastSyncAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class DevicesService {
  constructor(private readonly prisma: PostgresPrismaService) {}

  async create(createDeviceDto: CreateDeviceDto): Promise<Device> {
    const device = await this.prisma.device.create({
      data: {
        serial: createDeviceDto.serial,
        name: createDeviceDto.label,
      },
    });
    return device;
  }

  async findAll(): Promise<Device[]> {
    const devices = await this.prisma.device.findMany();
    return devices;
  }

  async findOne(id: string): Promise<Device | null> {
    const device = await this.prisma.device.findUnique({
      where: { id },
    });
    return device;
  }
}
