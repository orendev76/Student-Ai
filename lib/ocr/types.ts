export interface ParsedClass {
  period: number;
  className: string;
  teacherName?: string;
  roomNumber?: string;
}

export interface ParsedSchedule {
  schoolName?: string;
  studentName?: string;
  term?: string;
  classes: ParsedClass[];
  rawText: string;
  confidence?: number;
  processingTime?: number;
}