import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { BellScheduleService } from '@/lib/bell-schedule/service';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const data = await request.json();
    const { schoolName, term, classes, uploadedFile, parsedData } = data;

    // Check if school exists
    const bellScheduleService = new BellScheduleService();
    let school = null;
    let needsBellSchedule = false;

    if (schoolName) {
      school = await bellScheduleService.findSchoolByName(schoolName);
      
      if (!school) {
        // Create new school
        school = await bellScheduleService.createSchool(schoolName);
        needsBellSchedule = true;
      } else {
        // Check if school has bell schedules
        const schedules = await bellScheduleService.getBellSchedulesForSchool(school.id);
        needsBellSchedule = schedules.length === 0;
      }
    }

    // Create or update user's school association
    if (school) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { schoolId: school.id },
      });
    }

    // Calculate term dates (rough estimate - can be refined)
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    
    let startDate: Date;
    let endDate: Date;

    if (term?.toLowerCase().includes('fall')) {
      startDate = new Date(currentYear, 8, 1); // September 1
      endDate = new Date(currentYear, 11, 20); // December 20
    } else if (term?.toLowerCase().includes('spring')) {
      const springYear = currentMonth < 6 ? currentYear : currentYear + 1;
      startDate = new Date(springYear, 0, 15); // January 15
      endDate = new Date(springYear, 5, 15); // June 15
    } else {
      // Default to current semester
      if (currentMonth >= 8 || currentMonth <= 1) {
        // Fall semester
        startDate = new Date(currentYear, 8, 1);
        endDate = new Date(currentYear, 11, 20);
      } else {
        // Spring semester
        startDate = new Date(currentYear, 0, 15);
        endDate = new Date(currentYear, 5, 15);
      }
    }

    // Save schedule
    const schedule = await prisma.schedule.create({
      data: {
        userId: session.user.id,
        term: term || `${startDate.getFullYear()} Schedule`,
        startDate,
        endDate,
        uploadedFile,
        parsedData: parsedData ? JSON.stringify(parsedData) : undefined,
        classes: {
          create: classes.map((cls: any) => ({
            periodNumber: cls.period,
            className: cls.className,
            teacherName: cls.teacherName || undefined,
            roomNumber: cls.roomNumber || undefined,
          })),
        },
      },
      include: {
        classes: true,
      },
    });

    return NextResponse.json({
      scheduleId: schedule.id,
      needsBellSchedule,
      schoolId: school?.id,
    });
  } catch (error) {
    console.error('Error saving schedule:', error);
    return NextResponse.json(
      { error: 'Failed to save schedule' },
      { status: 500 }
    );
  }
}