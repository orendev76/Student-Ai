import vision from '@google-cloud/vision';
import { ParsedSchedule, ParsedClass } from './tesseract-service';

export class GoogleVisionOCRService {
  private client: vision.ImageAnnotatorClient;

  constructor() {
    this.client = new vision.ImageAnnotatorClient({
      keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    });
  }

  async extractTextFromImage(imageBuffer: Buffer): Promise<string> {
    try {
      const [result] = await this.client.textDetection({
        image: { content: imageBuffer },
      });

      const detections = result.textAnnotations;
      if (!detections || detections.length === 0) {
        throw new Error('No text found in image');
      }

      // The first annotation contains the entire extracted text
      return detections[0].description || '';
    } catch (error) {
      console.error('Google Vision API Error:', error);
      throw new Error('Failed to extract text from image using Google Vision');
    }
  }

  parseScheduleText(text: string): ParsedSchedule {
    const lines = text.split('\n').filter(line => line.trim() !== '');
    const classes: ParsedClass[] = [];
    
    let schoolName: string | undefined;
    let studentName: string | undefined;
    let term: string | undefined;

    // Enhanced patterns for better accuracy
    const periodPatterns = [
      /(?:period|per|p)\s*(\d+)/i,
      /^(\d+)(?:st|nd|rd|th)?\s+(?:period|per)/i,
      /^(\d+)\s*[-–]\s*/,
    ];
    
    const roomPatterns = [
      /(?:room|rm|r)\s*([A-Z0-9]+)/i,
      /\b([A-Z]\d{2,3})\b/,
      /\b(\d{3,4}[A-Z]?)\b/,
    ];

    const termPattern = /(?:fall|spring|summer|winter)\s*\d{4}/i;
    const schoolPatterns = [
      /(.+?)\s*(?:high\s*school|middle\s*school|academy|preparatory)/i,
      /^(.+?school)$/i,
    ];

    // Process each line
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Extract school name
      if (!schoolName) {
        for (const pattern of schoolPatterns) {
          const match = line.match(pattern);
          if (match) {
            schoolName = match[0].trim();
            break;
          }
        }
      }

      // Extract term
      const termMatch = line.match(termPattern);
      if (termMatch && !term) {
        term = termMatch[0];
      }

      // Extract period and class information
      let periodMatch = null;
      let periodNumber = 0;

      for (const pattern of periodPatterns) {
        periodMatch = line.match(pattern);
        if (periodMatch) {
          periodNumber = parseInt(periodMatch[1]);
          break;
        }
      }

      if (periodNumber > 0) {
        // Look for class information on the same line or next lines
        let className = 'Unknown Class';
        let teacherName: string | undefined;
        let roomNumber: string | undefined;

        // Extract from current line
        const remainingText = line.replace(/(?:period|per|p)\s*\d+/i, '').trim();
        const parts = remainingText.split(/\s{2,}|\t/);

        if (parts.length > 0 && parts[0]) {
          className = parts[0].trim();
        }

        // Look for room number
        for (const pattern of roomPatterns) {
          const roomMatch = line.match(pattern);
          if (roomMatch) {
            roomNumber = roomMatch[1];
            break;
          }
        }

        // Look for teacher name (usually capitalized words)
        const teacherMatch = remainingText.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/);
        if (teacherMatch && teacherMatch[0] !== className) {
          teacherName = teacherMatch[0];
        }

        // Check next line for additional info if needed
        if (i + 1 < lines.length && (!teacherName || !roomNumber)) {
          const nextLine = lines[i + 1];
          if (!roomNumber) {
            for (const pattern of roomPatterns) {
              const roomMatch = nextLine.match(pattern);
              if (roomMatch) {
                roomNumber = roomMatch[1];
                break;
              }
            }
          }
          if (!teacherName) {
            const teacherMatch = nextLine.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/);
            if (teacherMatch) {
              teacherName = teacherMatch[0];
            }
          }
        }

        classes.push({
          period: periodNumber,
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
}