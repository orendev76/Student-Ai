import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { Class, Schedule } from '@prisma/client';
import { BellScheduleWithPeriods } from '../bell-schedule/service';

export interface CalendarEvent {
  summary: string;
  description?: string;
  location?: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  recurrence?: string[];
  colorId?: string;
}

export class GoogleCalendarService {
  private oauth2Client: OAuth2Client;

  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      `${process.env.NEXTAUTH_URL}/api/auth/callback/google`
    );
  }

  setCredentials(accessToken: string, refreshToken?: string) {
    this.oauth2Client.setCredentials({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
  }

  async createCalendarEvents(
    schedule: Schedule & { classes: Class[] },
    bellSchedule: BellScheduleWithPeriods,
    timeZone: string = 'America/Los_Angeles'
  ): Promise<string[]> {
    const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
    const eventIds: string[] = [];

    // Create events for each class
    for (const classItem of schedule.classes) {
      const period = bellSchedule.periods.find(
        p => p.periodNumber === classItem.periodNumber
      );

      if (!period) continue;

      const events = this.generateRecurringEvents(
        classItem,
        period,
        schedule.startDate,
        schedule.endDate,
        timeZone
      );

      for (const event of events) {
        try {
          const response = await calendar.events.insert({
            calendarId: 'primary',
            requestBody: event,
          });

          if (response.data.id) {
            eventIds.push(response.data.id);
          }
        } catch (error) {
          console.error('Error creating calendar event:', error);
          throw new Error(`Failed to create event for ${classItem.className}`);
        }
      }
    }

    return eventIds;
  }

  private generateRecurringEvents(
    classItem: Class,
    period: { startTime: string; endTime: string; periodName: string },
    startDate: Date,
    endDate: Date,
    timeZone: string
  ): CalendarEvent[] {
    // For simplicity, create weekly recurring events (Mon-Fri)
    // In a real implementation, you'd want to consider school calendar, holidays, etc.

    const event: CalendarEvent = {
      summary: classItem.className,
      description: this.generateEventDescription(classItem, period),
      location: classItem.roomNumber || undefined,
      start: {
        dateTime: this.combineDateAndTime(startDate, period.startTime),
        timeZone,
      },
      end: {
        dateTime: this.combineDateAndTime(startDate, period.endTime),
        timeZone,
      },
      recurrence: [
        `RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;UNTIL=${this.formatDateForRRule(endDate)}`,
      ],
      colorId: classItem.color || this.getColorForPeriod(classItem.periodNumber),
    };

    return [event];
  }

  private generateEventDescription(classItem: Class, period: { periodName: string }): string {
    const parts = [
      `${period.periodName}`,
      classItem.teacherName ? `Teacher: ${classItem.teacherName}` : null,
      classItem.roomNumber ? `Room: ${classItem.roomNumber}` : null,
      classItem.description || null,
    ].filter(Boolean);

    return parts.join('\n');
  }

  private combineDateAndTime(date: Date, time: string): string {
    const [hours, minutes] = time.split(':').map(Number);
    const combined = new Date(date);
    combined.setHours(hours, minutes, 0, 0);
    return combined.toISOString();
  }

  private formatDateForRRule(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}${month}${day}T235959Z`;
  }

  private getColorForPeriod(periodNumber: number): string {
    // Google Calendar color IDs (1-11)
    const colors = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
    return colors[(periodNumber - 1) % colors.length];
  }

  async listCalendars() {
    const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
    
    try {
      const response = await calendar.calendarList.list();
      return response.data.items || [];
    } catch (error) {
      console.error('Error listing calendars:', error);
      throw new Error('Failed to list calendars');
    }
  }

  async deleteEvents(eventIds: string[]) {
    const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });

    for (const eventId of eventIds) {
      try {
        await calendar.events.delete({
          calendarId: 'primary',
          eventId,
        });
      } catch (error) {
        console.error(`Error deleting event ${eventId}:`, error);
      }
    }
  }

  // Update events when schedule changes
  async updateScheduleEvents(
    oldEventIds: string[],
    newSchedule: Schedule & { classes: Class[] },
    bellSchedule: BellScheduleWithPeriods,
    timeZone: string = 'America/Los_Angeles'
  ): Promise<string[]> {
    // Delete old events
    await this.deleteEvents(oldEventIds);

    // Create new events
    return await this.createCalendarEvents(newSchedule, bellSchedule, timeZone);
  }
}