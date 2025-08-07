import Tesseract from 'tesseract.js';
import { ParsedClass, ParsedSchedule } from './types';

export class TesseractOCRService {
  async extractTextFromImage(imageData: string | File): Promise<string> {
    try {
      const result = await Tesseract.recognize(imageData, 'eng', {
        logger: (m) => console.log(m),
      });
      
      return result.data.text;
    } catch (error) {
      console.error('OCR Error:', error);
      throw new Error('Failed to extract text from image');
    }
  }

  parseScheduleText(text: string): ParsedSchedule {
    const lines = text.split('\n').filter(line => line.trim() !== '');
    const classes: ParsedClass[] = [];
    
    let schoolName: string | undefined;
    let studentName: string | undefined;
    let term: string | undefined;

    // Common patterns for schedule parsing
    const periodPattern = /(?:period|per|p)\s*(\d+)/i;
    const roomPattern = /(?:room|rm|r)\s*([A-Z0-9]+)/i;
    const termPattern = /(?:fall|spring|summer|winter)\s*\d{4}/i;
    const teacherPattern = /(?:teacher|instructor):\s*([A-Za-z\s]+)/i;

    for (const line of lines) {
      // Try to extract school name (usually at the top)
      if (!schoolName && line.toLowerCase().includes('school')) {
        schoolName = line.trim();
        continue;
      }

      // Try to extract term
      const termMatch = line.match(termPattern);
      if (termMatch && !term) {
        term = termMatch[0];
      }

      // Try to extract period information
      const periodMatch = line.match(periodPattern);
      if (periodMatch) {
        const period = parseInt(periodMatch[1]);
        
        // Extract class name (usually after period number)
        const classNameMatch = line.replace(periodPattern, '').trim();
        const classNameParts = classNameMatch.split(/\s{2,}|\t/);
        const className = classNameParts[0]?.trim() || 'Unknown Class';

        // Extract room number
        const roomMatch = line.match(roomPattern);
        const roomNumber = roomMatch ? roomMatch[1] : undefined;

        // Extract teacher name
        let teacherName: string | undefined;
        const teacherMatch = line.match(teacherPattern);
        if (teacherMatch) {
          teacherName = teacherMatch[1].trim();
        } else {
          // Try to find teacher name in the remaining parts
          const possibleTeacher = classNameParts.find(part => 
            part.length > 3 && /^[A-Z][a-z]+/.test(part)
          );
          teacherName = possibleTeacher;
        }

        classes.push({
          period,
          className,
          teacherName,
          roomNumber,
        });
      }
    }

    // Sort classes by period
    classes.sort((a, b) => a.period - b.period);

    return {
      schoolName,
      studentName,
      term,
      classes,
      rawText: text,
    };
  }

  // Enhanced parsing for specific school formats
  parseScheduleWithFormat(text: string, format?: string): ParsedSchedule {
    // This can be extended to handle specific school schedule formats
    // For now, use the general parser
    return this.parseScheduleText(text);
  }
}