import tesseract from 'node-tesseract-ocr';
import sharp from 'sharp';
import { ParsedSchedule, ParsedClass } from './types';
import path from 'path';
import fs from 'fs/promises';
import os from 'os';

export class ServerOCRService {
  private config = {
    lang: 'eng',
    oem: 1,
    psm: 3,
  };

  async processScheduleImage(file: File): Promise<ParsedSchedule> {
    const startTime = Date.now();
    let tempFilePath = '';
    
    try {
      // Convert File to buffer
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      // Create temp file path
      const tempDir = os.tmpdir();
      const tempFileName = `schedule_${Date.now()}_${Math.random().toString(36).substring(7)}.png`;
      tempFilePath = path.join(tempDir, tempFileName);
      
      // Preprocess image with sharp for better OCR results
      await sharp(buffer)
        .resize(2000, null, { 
          withoutEnlargement: true,
          fit: 'inside'
        })
        .grayscale()
        .normalize()
        .sharpen()
        .toFile(tempFilePath);
      
      console.log(`Starting OCR processing for: ${file.name}`);
      
      // Perform OCR
      const text = await tesseract.recognize(tempFilePath, this.config);
      
      const processingTime = Date.now() - startTime;
      console.log(`OCR completed in ${processingTime}ms`);
      
      // Parse the extracted text
      const parsedSchedule = this.parseScheduleText(text, file.name);
      
      // Add confidence score based on parsing results
      const confidence = this.calculateConfidence(parsedSchedule);
      
      return {
        ...parsedSchedule,
        confidence,
        processingTime
      };
    } catch (error) {
      console.error('OCR processing error:', error);
      throw new Error('Failed to process image with OCR');
    } finally {
      // Clean up temp file
      if (tempFilePath) {
        try {
          await fs.unlink(tempFilePath);
        } catch (err) {
          console.error('Failed to delete temp file:', err);
        }
      }
    }
  }

  private parseScheduleText(text: string, fileName: string): ParsedSchedule {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);
    
    // Enhanced patterns for common schedule formats
    const patterns = {
      // Period patterns
      period: [
        /Period\s*(\d+):\s*(.+)/i,
        /P(\d+)\s*[-–]\s*(.+)/i,
        /(\d+)(?:st|nd|rd|th)?\s+Period:\s*(.+)/i,
        /Block\s*(\d+):\s*(.+)/i,
        /(\d+)\s*\)\s*(.+)/i,
        /^(\d+)\s+(.+?)(?:\s+[A-Z]\d+|\s+Room)/i
      ],
      
      // Teacher patterns
      teacher: [
        /(?:Teacher|Instructor|Prof\.?|Mr\.?|Mrs\.?|Ms\.?|Dr\.?)\s*:?\s*([A-Z][a-zA-Z\s\-']+)/i,
        /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s*$/,
        /\b(?:with\s+)?([A-Z][a-z]+(?:\s+[A-Z]\.?)?(?:\s+[A-Z][a-z]+)?)\b/
      ],
      
      // Room patterns
      room: [
        /(?:Room|Rm|R\.?)\s*#?\s*([A-Z]?\d+[A-Z]?)/i,
        /\b([A-Z]\d{2,3}[A-Z]?)\b/,
        /\b(\d{2,4}[A-Z]?)\b(?!.*Period)/,
        /Building\s*([A-Z])\s*(?:Room\s*)?(\d+)/i
      ],
      
      // School name patterns
      school: [
        /([A-Z][a-zA-Z\s]+(?:High School|Middle School|Academy|Preparatory|School))/i,
        /^([A-Z][a-zA-Z\s]+School)$/im
      ],
      
      // Term patterns
      term: [
        /(Fall|Spring|Summer|Winter)\s*\d{4}/i,
        /(\d{4}[-–]\d{4})\s*(First|Second|1st|2nd)?\s*Semester/i,
        /Semester\s*(\d+)\s*\d{4}/i,
        /(Q\d+)\s*\d{4}/i
      ]
    };
    
    const classes: ParsedClass[] = [];
    let schoolName: string | undefined;
    let term: string | undefined;
    
    // First pass: Look for school name and term
    for (const line of lines) {
      if (!schoolName) {
        for (const pattern of patterns.school) {
          const match = line.match(pattern);
          if (match) {
            schoolName = match[1].trim();
            break;
          }
        }
      }
      
      if (!term) {
        for (const pattern of patterns.term) {
          const match = line.match(pattern);
          if (match) {
            term = match[0].trim();
            break;
          }
        }
      }
    }
    
    // Second pass: Extract classes
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      let periodMatch = null;
      let periodNumber: number | undefined;
      let className: string | undefined;
      
      // Try to match period patterns
      for (const pattern of patterns.period) {
        const match = line.match(pattern);
        if (match) {
          periodMatch = match;
          periodNumber = parseInt(match[1]);
          className = match[2].trim();
          break;
        }
      }
      
      if (periodMatch && periodNumber && className) {
        let teacherName: string | undefined;
        let roomNumber: string | undefined;
        
        // Extract teacher and room from the same line or next lines
        const searchLines = [className, ...lines.slice(i + 1, i + 3)];
        
        for (const searchLine of searchLines) {
          // Look for room number
          if (!roomNumber) {
            for (const pattern of patterns.room) {
              const match = searchLine.match(pattern);
              if (match) {
                roomNumber = match[1];
                if (match[2]) roomNumber = match[1] + match[2];
                break;
              }
            }
          }
          
          // Look for teacher name
          if (!teacherName) {
            for (const pattern of patterns.teacher) {
              const match = searchLine.match(pattern);
              if (match && match[1].length > 2) {
                teacherName = match[1].trim();
                break;
              }
            }
          }
        }
        
        // Clean up class name (remove teacher/room if included)
        className = className
          .replace(/\s*[-–]\s*$/, '')
          .replace(/\s+Room\s+\S+/i, '')
          .replace(/\s+[A-Z]\d+\s*$/, '')
          .replace(/\s+(?:Mr|Mrs|Ms|Dr)\.?\s+\S+.*$/i, '')
          .trim();
        
        // Add the class if it seems valid
        if (className.length > 2 && periodNumber > 0 && periodNumber < 15) {
          classes.push({
            period: periodNumber,
            className,
            teacherName,
            roomNumber
          });
        }
      }
    }
    
    // If no classes found, try a more aggressive pattern matching
    if (classes.length === 0) {
      console.log('No classes found with standard patterns, trying alternative parsing...');
      
      // Look for numbered items that might be classes
      const numberedItems = lines.filter(line => /^\d+[\.\)\s]/.test(line));
      
      for (const item of numberedItems) {
        const match = item.match(/^(\d+)[\.\)\s]+(.+)/);
        if (match) {
          const period = parseInt(match[1]);
          const content = match[2];
          
          if (period > 0 && period < 15 && content.length > 3) {
            // Extract class name (usually the first part)
            const parts = content.split(/\s{2,}|\s*[-–]\s*/);
            const className = parts[0].trim();
            
            classes.push({
              period,
              className,
              teacherName: parts[1]?.trim(),
              roomNumber: parts[2]?.trim()
            });
          }
        }
      }
    }
    
    // Sort classes by period
    classes.sort((a, b) => a.period - b.period);
    
    return {
      schoolName,
      term,
      classes,
      rawText: text.substring(0, 1000) // First 1000 chars for reference
    };
  }

  private calculateConfidence(schedule: ParsedSchedule): number {
    let score = 0;
    let maxScore = 0;
    
    // Check for school name
    maxScore += 20;
    if (schedule.schoolName) score += 20;
    
    // Check for term
    maxScore += 10;
    if (schedule.term) score += 10;
    
    // Check number of classes
    maxScore += 20;
    if (schedule.classes.length >= 4 && schedule.classes.length <= 10) {
      score += 20;
    } else if (schedule.classes.length > 0) {
      score += 10;
    }
    
    // Check class details
    for (const cls of schedule.classes) {
      maxScore += 10;
      
      let classScore = 0;
      if (cls.className && cls.className.length > 2) classScore += 4;
      if (cls.teacherName) classScore += 3;
      if (cls.roomNumber) classScore += 3;
      
      score += classScore;
    }
    
    return Math.round((score / maxScore) * 100);
  }
}