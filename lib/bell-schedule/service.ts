import { prisma } from '@/lib/prisma';
import { BellSchedule, Period, School } from '@prisma/client';

export type DayType = 'REGULAR' | 'SUPPORT' | 'LATE_START' | 'ASSEMBLY' | 'MINIMUM' | 'CUSTOM';

export interface BellScheduleWithPeriods extends BellSchedule {
  periods: Period[];
}

export interface CreateBellScheduleInput {
  schoolId: string;
  name: string;
  dayType: DayType;
  periods: {
    periodNumber: number;
    periodName: string;
    startTime: string;
    endTime: string;
    order: number;
  }[];
  effectiveDate?: Date;
  expiryDate?: Date;
}

export class BellScheduleService {
  async createSchool(name: string, district?: string, address?: string) {
    return await prisma.school.create({
      data: {
        name,
        district,
        address,
      },
    });
  }

  async findSchoolByName(name: string) {
    return await prisma.school.findFirst({
      where: {
        name: {
          contains: name,
        },
      },
    });
  }

  async getAllSchools() {
    return await prisma.school.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async createBellSchedule(input: CreateBellScheduleInput) {
    const { schoolId, name, dayType, periods, effectiveDate, expiryDate } = input;

    return await prisma.bellSchedule.create({
      data: {
        schoolId,
        name,
        dayType,
        effectiveDate,
        expiryDate,
        periods: {
          create: periods,
        },
      },
      include: {
        periods: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async getBellSchedulesForSchool(schoolId: string): Promise<BellScheduleWithPeriods[]> {
    return await prisma.bellSchedule.findMany({
      where: {
        schoolId,
        isActive: true,
      },
      include: {
        periods: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async getBellScheduleById(id: string): Promise<BellScheduleWithPeriods | null> {
    return await prisma.bellSchedule.findUnique({
      where: { id },
      include: {
        periods: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async updateBellSchedule(
    id: string,
    data: Partial<CreateBellScheduleInput>
  ): Promise<BellScheduleWithPeriods> {
    const { periods, ...scheduleData } = data;

    // If periods are provided, delete existing and create new ones
    if (periods) {
      await prisma.period.deleteMany({
        where: { bellScheduleId: id },
      });
    }

    return await prisma.bellSchedule.update({
      where: { id },
      data: {
        ...scheduleData,
        ...(periods && {
          periods: {
            create: periods,
          },
        }),
      },
      include: {
        periods: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async deactivateBellSchedule(id: string) {
    return await prisma.bellSchedule.update({
      where: { id },
      data: { isActive: false },
    });
  }

  // Helper method to parse bell schedule from text (e.g., from OCR)
  parseBellScheduleFromText(text: string): {
    periods: Array<{
      periodNumber: number;
      periodName: string;
      startTime: string;
      endTime: string;
      order: number;
    }>;
  } {
    const periods: Array<{
      periodNumber: number;
      periodName: string;
      startTime: string;
      endTime: string;
      order: number;
    }> = [];

    const lines = text.split('\n').filter(line => line.trim() !== '');
    const timePattern = /(\d{1,2}):(\d{2})\s*(am|pm)?/gi;

    let order = 0;
    for (const line of lines) {
      // Look for period information with times
      const periodMatch = line.match(/(?:period|per|p)\s*(\d+)/i);
      const timeMatches = Array.from(line.matchAll(timePattern));

      if (periodMatch && timeMatches.length >= 2) {
        const periodNumber = parseInt(periodMatch[1]);
        const periodName = `Period ${periodNumber}`;

        // Convert times to 24-hour format
        const startTime = this.convertTo24Hour(timeMatches[0][0]);
        const endTime = this.convertTo24Hour(timeMatches[1][0]);

        periods.push({
          periodNumber,
          periodName,
          startTime,
          endTime,
          order: order++,
        });
      }
    }

    return { periods };
  }

  private convertTo24Hour(time12h: string): string {
    const [time, modifier] = time12h.split(/\s+/);
    let [hours, minutes] = time.split(':').map(Number);

    if (modifier?.toLowerCase() === 'pm' && hours < 12) {
      hours += 12;
    }
    if (modifier?.toLowerCase() === 'am' && hours === 12) {
      hours = 0;
    }

    // If no am/pm specified, make educated guess based on hour
    if (!modifier) {
      if (hours < 7) hours += 12; // Assume afternoon for hours 1-6
    }

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }

  // Get the appropriate bell schedule for a specific date
  async getActiveBellScheduleForDate(
    schoolId: string,
    date: Date,
    dayType: DayType
  ): Promise<BellScheduleWithPeriods | null> {
    return await prisma.bellSchedule.findFirst({
      where: {
        schoolId,
        dayType,
        isActive: true,
        OR: [
          {
            effectiveDate: { lte: date },
            expiryDate: { gte: date },
          },
          {
            effectiveDate: { lte: date },
            expiryDate: null,
          },
          {
            effectiveDate: null,
            expiryDate: null,
          },
        ],
      },
      include: {
        periods: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }
}