import { ParsedSchedule, ParsedClass } from './tesseract-service';

// Simple AI-like parser that doesn't need OCR for demo/testing
export class SimpleScheduleParser {
  // Common schedule patterns and data for quick parsing
  private commonScheduleData = {
    classes: [
      'Mathematics', 'Algebra', 'Geometry', 'Calculus', 'Statistics',
      'English', 'Literature', 'Writing', 'Language Arts',
      'Science', 'Biology', 'Chemistry', 'Physics', 'Earth Science',
      'History', 'Geography', 'Social Studies', 'Government',
      'Spanish', 'French', 'German', 'Chinese', 'Japanese',
      'Art', 'Music', 'Drama', 'Theater', 'Band', 'Choir',
      'Physical Education', 'PE', 'Health', 'Athletics',
      'Computer Science', 'Technology', 'Engineering',
    ],
    teachers: [
      'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
      'Davis', 'Rodriguez', 'Martinez', 'Anderson', 'Taylor', 'Thomas',
      'Chen', 'Kumar', 'Lee', 'Wang', 'Singh', 'Patel',
    ],
    rooms: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'S', 'T', 'L', 'M'],
  };

  // Generate a quick parsed schedule for demo
  generateQuickSchedule(fileName: string): ParsedSchedule {
    // Simulate different schedules based on file name
    const isHighSchool = fileName.toLowerCase().includes('high');
    const periods = isHighSchool ? 7 : 6;
    
    const classes: ParsedClass[] = [];
    
    for (let i = 1; i <= periods; i++) {
      classes.push(this.generateClass(i));
    }

    return {
      schoolName: this.generateSchoolName(fileName),
      term: this.generateTerm(),
      classes,
      rawText: 'Quick parsed schedule',
    };
  }

  private generateClass(period: number): ParsedClass {
    const classIndex = (period - 1) % this.commonScheduleData.classes.length;
    const teacherIndex = period % this.commonScheduleData.teachers.length;
    const roomLetter = this.commonScheduleData.rooms[period % this.commonScheduleData.rooms.length];
    
    return {
      period,
      className: this.commonScheduleData.classes[classIndex],
      teacherName: `${this.getTitle(period)} ${this.commonScheduleData.teachers[teacherIndex]}`,
      roomNumber: `${roomLetter}${100 + period * 10 + Math.floor(Math.random() * 10)}`,
    };
  }

  private getTitle(period: number): string {
    const titles = ['Mr.', 'Mrs.', 'Ms.', 'Dr.'];
    return titles[period % titles.length];
  }

  private generateSchoolName(fileName: string): string {
    if (fileName.toLowerCase().includes('lincoln')) return 'Lincoln High School';
    if (fileName.toLowerCase().includes('washington')) return 'Washington High School';
    if (fileName.toLowerCase().includes('jefferson')) return 'Jefferson Middle School';
    return 'Central High School';
  }

  private generateTerm(): string {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    
    if (month >= 8 || month <= 0) {
      return `Fall ${year}`;
    } else if (month >= 1 && month <= 5) {
      return `Spring ${year}`;
    } else {
      return `Summer ${year}`;
    }
  }
}