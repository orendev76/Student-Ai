import { BellScheduleWithPeriods, DayType } from '../bell-schedule/service';
import { ParsedClass } from '../ocr';

export interface MappedClass {
  period: number;
  className: string;
  teacherName?: string;
  roomNumber?: string;
  startTime: string;
  endTime: string;
  dayType: DayType;
}

export interface DaySchedulePattern {
  monday: DayType;
  tuesday: DayType;
  wednesday: DayType;
  thursday: DayType;
  friday: DayType;
}

export class ClassTimeMapper {
  private defaultPattern: DaySchedulePattern = {
    monday: 'REGULAR',
    tuesday: 'REGULAR',
    wednesday: 'SUPPORT',
    thursday: 'REGULAR',
    friday: 'REGULAR',
  };

  mapClassesToTimes(
    classes: ParsedClass[],
    bellSchedules: BellScheduleWithPeriods[],
    pattern?: DaySchedulePattern
  ): { [key: string]: MappedClass[] } {
    const schedulePattern = pattern || this.defaultPattern;
    const mappedSchedule: { [key: string]: MappedClass[] } = {};

    // Map classes for each day of the week
    Object.entries(schedulePattern).forEach(([day, dayType]) => {
      const bellSchedule = bellSchedules.find(bs => bs.dayType === dayType);
      
      if (!bellSchedule) {
        console.warn(`No bell schedule found for ${dayType} on ${day}`);
        return;
      }

      mappedSchedule[day] = this.mapClassesForDay(classes, bellSchedule, dayType);
    });

    return mappedSchedule;
  }

  private mapClassesForDay(
    classes: ParsedClass[],
    bellSchedule: BellScheduleWithPeriods,
    dayType: DayType
  ): MappedClass[] {
    const mappedClasses: MappedClass[] = [];

    for (const classItem of classes) {
      const period = bellSchedule.periods.find(
        p => p.periodNumber === classItem.period
      );

      if (!period) {
        console.warn(`No period ${classItem.period} found in bell schedule`);
        continue;
      }

      mappedClasses.push({
        period: classItem.period,
        className: classItem.className,
        teacherName: classItem.teacherName,
        roomNumber: classItem.roomNumber,
        startTime: period.startTime,
        endTime: period.endTime,
        dayType,
      });
    }

    return mappedClasses.sort((a, b) => a.period - b.period);
  }

  // Handle special cases like block schedules
  mapBlockSchedule(
    classes: ParsedClass[],
    bellSchedules: BellScheduleWithPeriods[],
    blockPattern: 'AB' | 'OddEven'
  ): { [key: string]: MappedClass[] } {
    const mappedSchedule: { [key: string]: MappedClass[] } = {};

    if (blockPattern === 'AB') {
      // A/B block schedule - alternating days
      const aBlockClasses = classes.filter(c => c.period <= 4);
      const bBlockClasses = classes.filter(c => c.period > 4);

      const regularSchedule = bellSchedules.find(bs => bs.dayType === 'REGULAR');
      if (!regularSchedule) return mappedSchedule;

      mappedSchedule.monday = this.mapClassesForDay(aBlockClasses, regularSchedule, DayType.REGULAR);
      mappedSchedule.tuesday = this.mapClassesForDay(bBlockClasses, regularSchedule, DayType.REGULAR);
      mappedSchedule.wednesday = this.mapClassesForDay(aBlockClasses, regularSchedule, DayType.REGULAR);
      mappedSchedule.thursday = this.mapClassesForDay(bBlockClasses, regularSchedule, DayType.REGULAR);
      mappedSchedule.friday = this.mapClassesForDay(classes, regularSchedule, DayType.REGULAR);
    } else if (blockPattern === 'OddEven') {
      // Odd/Even schedule
      const oddClasses = classes.filter(c => c.period % 2 === 1);
      const evenClasses = classes.filter(c => c.period % 2 === 0);

      const regularSchedule = bellSchedules.find(bs => bs.dayType === 'REGULAR');
      if (!regularSchedule) return mappedSchedule;

      mappedSchedule.monday = this.mapClassesForDay(oddClasses, regularSchedule, DayType.REGULAR);
      mappedSchedule.tuesday = this.mapClassesForDay(evenClasses, regularSchedule, DayType.REGULAR);
      mappedSchedule.wednesday = this.mapClassesForDay(oddClasses, regularSchedule, DayType.REGULAR);
      mappedSchedule.thursday = this.mapClassesForDay(evenClasses, regularSchedule, DayType.REGULAR);
      mappedSchedule.friday = this.mapClassesForDay(classes, regularSchedule, DayType.REGULAR);
    }

    return mappedSchedule;
  }

  // Validate that all periods in the parsed schedule have corresponding bell schedule times
  validateMapping(
    classes: ParsedClass[],
    bellSchedule: BellScheduleWithPeriods
  ): { valid: boolean; missingPeriods: number[] } {
    const missingPeriods: number[] = [];
    const availablePeriods = bellSchedule.periods.map(p => p.periodNumber);

    for (const classItem of classes) {
      if (!availablePeriods.includes(classItem.period)) {
        missingPeriods.push(classItem.period);
      }
    }

    return {
      valid: missingPeriods.length === 0,
      missingPeriods: [...new Set(missingPeriods)],
    };
  }

  // Generate a time grid showing all periods and their times
  generateTimeGrid(bellSchedules: BellScheduleWithPeriods[]): {
    [dayType: string]: Array<{
      periodNumber: number;
      periodName: string;
      startTime: string;
      endTime: string;
    }>;
  } {
    const grid: { [dayType: string]: Array<any> } = {};

    for (const schedule of bellSchedules) {
      grid[schedule.dayType] = schedule.periods
        .sort((a, b) => a.order - b.order)
        .map(period => ({
          periodNumber: period.periodNumber,
          periodName: period.periodName,
          startTime: period.startTime,
          endTime: period.endTime,
        }));
    }

    return grid;
  }
}