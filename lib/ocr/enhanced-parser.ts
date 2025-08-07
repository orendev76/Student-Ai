import { ParsedSchedule, ParsedClass } from './tesseract-service';

interface ClassPattern {
  period: RegExp[];
  className: RegExp[];
  teacher: RegExp[];
  room: RegExp[];
}

export class EnhancedScheduleParser {
  private patterns: ClassPattern = {
    period: [
      /(?:period|per|pd|p)\s*(\d+)/i,
      /^(\d+)(?:st|nd|rd|th)?\s+(?:period|per)/i,
      /^(\d+)\s*[-–:]\s*/,
      /\b(?:per|period)\s*(\d+)\b/i,
    ],
    className: [
      /(?:course|class):\s*([^,\n]+)/i,
      /([A-Z][A-Za-z\s&]+(?:\d+)?)\s*(?:-|–|\|)/,
      /^([A-Z][A-Za-z\s]+(?:\d+)?)\s+[A-Z]{2,}/,
    ],
    teacher: [
      /(?:teacher|instructor|prof):\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i,
      /\b([A-Z][a-z]+,?\s+[A-Z][a-z]+)\b/,
      /(?:mr|mrs|ms|dr|prof)\.?\s+([A-Z][a-z]+)/i,
    ],
    room: [
      /(?:room|rm|r)\.?\s*([A-Z0-9]+)/i,
      /\b([A-Z]\d{2,3})\b/,
      /\b(\d{3,4}[A-Z]?)\b/,
      /(?:building|bldg)\.?\s*([A-Z0-9]+)/i,
    ],
  };

  private subjectKeywords = [
    'math', 'algebra', 'geometry', 'calculus', 'statistics',
    'english', 'literature', 'writing', 'composition',
    'science', 'biology', 'chemistry', 'physics', 'environmental',
    'history', 'geography', 'social', 'civics', 'government',
    'spanish', 'french', 'german', 'chinese', 'language',
    'art', 'music', 'drama', 'theater', 'band', 'choir',
    'pe', 'physical education', 'health', 'athletics',
    'computer', 'technology', 'programming', 'engineering',
  ];

  parseScheduleText(text: string): ParsedSchedule {
    // Pre-process text for better parsing
    const processedText = this.preprocessText(text);
    const lines = processedText.split('\n').filter(line => line.trim() !== '');
    
    // Extract metadata
    const metadata = this.extractMetadata(lines);
    
    // Group lines into potential class blocks
    const classBlocks = this.groupIntoClassBlocks(lines);
    
    // Parse each class block
    const classes = classBlocks
      .map(block => this.parseClassBlock(block))
      .filter(cls => cls !== null) as ParsedClass[];

    // Sort and validate classes
    const validatedClasses = this.validateAndSortClasses(classes);

    return {
      schoolName: metadata.schoolName,
      studentName: metadata.studentName,
      term: metadata.term,
      classes: validatedClasses,
      rawText: text,
    };
  }

  private preprocessText(text: string): string {
    return text
      .replace(/\t+/g, ' ')  // Replace tabs with spaces
      .replace(/\s{2,}/g, ' ')  // Replace multiple spaces with single space
      .replace(/[^\S\r\n]+/g, ' ')  // Normalize whitespace
      .trim();
  }

  private extractMetadata(lines: string[]): {
    schoolName?: string;
    studentName?: string;
    term?: string;
  } {
    let schoolName: string | undefined;
    let studentName: string | undefined;
    let term: string | undefined;

    for (const line of lines.slice(0, 10)) {  // Check first 10 lines for metadata
      // School name patterns
      if (!schoolName && /school|academy|high|middle|elementary/i.test(line)) {
        schoolName = line.trim();
      }

      // Term patterns
      if (!term) {
        const termMatch = line.match(/(?:fall|spring|summer|winter)\s*\d{4}/i);
        if (termMatch) {
          term = termMatch[0];
        }
      }

      // Student name patterns
      if (!studentName && /student|name:/i.test(line)) {
        const nameMatch = line.match(/(?:student|name):\s*([A-Za-z\s]+)/i);
        if (nameMatch) {
          studentName = nameMatch[1].trim();
        }
      }
    }

    return { schoolName, studentName, term };
  }

  private groupIntoClassBlocks(lines: string[]): string[][] {
    const blocks: string[][] = [];
    let currentBlock: string[] = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Check if this line starts a new class entry
      if (this.isNewClassLine(line)) {
        if (currentBlock.length > 0) {
          blocks.push(currentBlock);
        }
        currentBlock = [line];
      } else if (currentBlock.length > 0) {
        // Add to current block if it seems related
        if (this.isRelatedLine(line, currentBlock)) {
          currentBlock.push(line);
        } else if (line.trim()) {
          // Start new block if unrelated
          blocks.push(currentBlock);
          currentBlock = [line];
        }
      } else {
        currentBlock = [line];
      }
    }
    
    if (currentBlock.length > 0) {
      blocks.push(currentBlock);
    }
    
    return blocks;
  }

  private isNewClassLine(line: string): boolean {
    // Check if line starts with a period indicator
    for (const pattern of this.patterns.period) {
      if (pattern.test(line)) {
        return true;
      }
    }
    return false;
  }

  private isRelatedLine(line: string, block: string[]): boolean {
    // Check if line contains teacher, room, or additional info
    const hasTeacher = this.patterns.teacher.some(p => p.test(line));
    const hasRoom = this.patterns.room.some(p => p.test(line));
    const hasTime = /\d{1,2}:\d{2}/.test(line);
    
    return hasTeacher || hasRoom || hasTime || line.length < 50;
  }

  private parseClassBlock(block: string[]): ParsedClass | null {
    const fullText = block.join(' ');
    
    // Extract period
    let period = 0;
    for (const pattern of this.patterns.period) {
      const match = fullText.match(pattern);
      if (match) {
        period = parseInt(match[1]);
        break;
      }
    }
    
    if (period === 0) return null;

    // Extract class name
    let className = this.extractClassName(fullText, period);
    
    // Extract teacher name
    let teacherName: string | undefined;
    for (const pattern of this.patterns.teacher) {
      const match = fullText.match(pattern);
      if (match) {
        teacherName = match[1].trim();
        break;
      }
    }

    // Extract room number
    let roomNumber: string | undefined;
    for (const pattern of this.patterns.room) {
      const match = fullText.match(pattern);
      if (match) {
        roomNumber = match[1].trim();
        break;
      }
    }

    return {
      period,
      className: className || `Period ${period} Class`,
      teacherName,
      roomNumber,
    };
  }

  private extractClassName(text: string, period: number): string {
    // Remove period information first
    let cleanText = text;
    for (const pattern of this.patterns.period) {
      cleanText = cleanText.replace(pattern, '').trim();
    }

    // Look for subject keywords
    for (const keyword of this.subjectKeywords) {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      if (regex.test(cleanText)) {
        // Extract the phrase containing the keyword
        const words = cleanText.split(/\s+/);
        const keywordIndex = words.findIndex(w => regex.test(w));
        if (keywordIndex !== -1) {
          // Take surrounding words
          const start = Math.max(0, keywordIndex - 1);
          const end = Math.min(words.length, keywordIndex + 3);
          return words.slice(start, end).join(' ').trim();
        }
      }
    }

    // Try pattern matching
    for (const pattern of this.patterns.className) {
      const match = cleanText.match(pattern);
      if (match) {
        return match[1].trim();
      }
    }

    // Fallback: take first significant phrase
    const words = cleanText.split(/\s+/);
    const significantWords = words.filter(w => 
      w.length > 2 && /^[A-Z]/.test(w)
    );
    
    if (significantWords.length > 0) {
      return significantWords.slice(0, 3).join(' ');
    }

    return `Period ${period} Class`;
  }

  private validateAndSortClasses(classes: ParsedClass[]): ParsedClass[] {
    // Remove duplicates
    const uniqueClasses = classes.reduce((acc, cls) => {
      const exists = acc.find(c => c.period === cls.period);
      if (!exists) {
        acc.push(cls);
      }
      return acc;
    }, [] as ParsedClass[]);

    // Sort by period
    return uniqueClasses.sort((a, b) => a.period - b.period);
  }
}