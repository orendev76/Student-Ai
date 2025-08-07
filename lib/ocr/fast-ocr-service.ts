import { TesseractOCRService } from './tesseract-service';
import { EnhancedScheduleParser } from './enhanced-parser';
import { ParsedSchedule } from './tesseract-service';
import Tesseract from 'tesseract.js';

interface OCRCache {
  [key: string]: {
    text: string;
    timestamp: number;
  };
}

export class FastOCRService {
  private tesseractService: TesseractOCRService;
  private parser: EnhancedScheduleParser;
  private cache: OCRCache = {};
  private cacheTimeout = 5 * 60 * 1000; // 5 minutes
  private worker: Tesseract.Worker | null = null;

  constructor() {
    this.tesseractService = new TesseractOCRService();
    this.parser = new EnhancedScheduleParser();
  }

  async initialize() {
    // Pre-create worker for faster processing
    this.worker = await Tesseract.createWorker({
      logger: () => {}, // Disable logging for speed
      cacheMethod: 'readOnly',
    });
    
    await this.worker.loadLanguage('eng');
    await this.worker.initialize('eng');
    
    // Set recognition parameters for speed
    await this.worker.setParameters({
      tessedit_pageseg_mode: Tesseract.PSM.AUTO,
      tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:-()/',
    });
  }

  async processScheduleImage(imageData: string | File | Buffer): Promise<ParsedSchedule> {
    try {
      // Generate cache key
      const cacheKey = await this.generateCacheKey(imageData);
      
      // Check cache
      const cached = this.getFromCache(cacheKey);
      if (cached) {
        console.log('Using cached OCR result');
        return this.parser.parseScheduleText(cached);
      }

      // Ensure worker is initialized
      if (!this.worker) {
        await this.initialize();
      }

      // Process image
      const text = await this.extractTextOptimized(imageData);
      
      // Cache the result
      this.addToCache(cacheKey, text);
      
      // Parse with enhanced parser
      return this.parser.parseScheduleText(text);
    } catch (error) {
      console.error('Fast OCR Error:', error);
      // Fallback to standard service
      const text = await this.tesseractService.extractTextFromImage(imageData as string | File);
      return this.parser.parseScheduleText(text);
    }
  }

  private async extractTextOptimized(imageData: string | File | Buffer): Promise<string> {
    if (!this.worker) {
      throw new Error('Worker not initialized');
    }

    // Convert to base64 if needed
    let image: string;
    if (Buffer.isBuffer(imageData)) {
      image = `data:image/png;base64,${imageData.toString('base64')}`;
    } else if (typeof imageData === 'string') {
      image = imageData;
    } else {
      // File - convert to base64
      const buffer = await imageData.arrayBuffer();
      const base64 = Buffer.from(buffer).toString('base64');
      image = `data:${imageData.type};base64,${base64}`;
    }

    // Perform OCR
    const { data: { text } } = await this.worker.recognize(image, {
      rectangle: undefined, // Process entire image
    });

    return text;
  }

  private async generateCacheKey(imageData: string | File | Buffer): Promise<string> {
    if (typeof imageData === 'string') {
      // For base64 strings, use a portion as key
      return imageData.substring(0, 100);
    } else if (Buffer.isBuffer(imageData)) {
      // For buffers, use size and first bytes
      return `buffer_${imageData.length}_${imageData.slice(0, 20).toString('hex')}`;
    } else {
      // For files, use name and size
      return `file_${imageData.name}_${imageData.size}`;
    }
  }

  private getFromCache(key: string): string | null {
    const cached = this.cache[key];
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.text;
    }
    // Clean up expired entry
    if (cached) {
      delete this.cache[key];
    }
    return null;
  }

  private addToCache(key: string, text: string) {
    this.cache[key] = {
      text,
      timestamp: Date.now(),
    };

    // Clean up old entries
    this.cleanupCache();
  }

  private cleanupCache() {
    const now = Date.now();
    Object.keys(this.cache).forEach(key => {
      if (now - this.cache[key].timestamp > this.cacheTimeout) {
        delete this.cache[key];
      }
    });
  }

  async cleanup() {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
    }
  }
}

// Singleton instance
let fastOCRService: FastOCRService | null = null;

export async function getFastOCRService(): Promise<FastOCRService> {
  if (!fastOCRService) {
    fastOCRService = new FastOCRService();
    await fastOCRService.initialize();
  }
  return fastOCRService;
}