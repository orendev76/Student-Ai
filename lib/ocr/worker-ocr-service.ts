import Tesseract from 'tesseract.js';
import { ParsedSchedule, ParsedClass } from './tesseract-service';
import { EnhancedScheduleParser } from './enhanced-parser';

// Optimized OCR service that actually reads the image
export class WorkerOCRService {
  private parser: EnhancedScheduleParser;
  
  constructor() {
    this.parser = new EnhancedScheduleParser();
  }

  async processScheduleImage(file: File): Promise<ParsedSchedule> {
    console.log('Starting OCR processing for:', file.name);
    
    try {
      // Create a worker with optimized settings
      const worker = await Tesseract.createWorker({
        logger: (m) => {
          if (m.status === 'recognizing text') {
            console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
          }
        },
        cacheMethod: 'none', // Don't cache for faster startup
        gzip: false, // Disable gzip for faster loading
      });

      // Configure for speed
      await worker.loadLanguage('eng');
      await worker.initialize('eng');
      
      // Set parameters for better schedule recognition
      await worker.setParameters({
        tessedit_pageseg_mode: Tesseract.PSM.AUTO,
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:-()[]/',
        tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY, // Faster neural network mode
      });

      // Convert file to image data
      const imageData = await this.fileToImageData(file);
      
      // Perform OCR
      const startTime = Date.now();
      const { data: { text, confidence } } = await worker.recognize(imageData);
      const ocrTime = Date.now() - startTime;
      
      console.log(`OCR completed in ${ocrTime}ms with ${confidence}% confidence`);
      console.log('Extracted text preview:', text.substring(0, 200));
      
      // Terminate worker
      await worker.terminate();
      
      // Parse the text
      const parsedSchedule = this.parser.parseScheduleText(text);
      
      // Add confidence score
      (parsedSchedule as any).confidence = confidence;
      
      return parsedSchedule;
      
    } catch (error) {
      console.error('OCR Error:', error);
      throw error;
    }
  }

  private async fileToImageData(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve(e.target?.result as string);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
}