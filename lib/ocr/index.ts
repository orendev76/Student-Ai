import { TesseractOCRService } from './tesseract-service';
import { GoogleVisionOCRService } from './google-vision-service';

export type OCRProvider = 'tesseract' | 'google-vision';

export class OCRService {
  private provider: OCRProvider;
  private tesseractService: TesseractOCRService;
  private googleVisionService: GoogleVisionOCRService | null = null;

  constructor(provider: OCRProvider = 'tesseract') {
    this.provider = provider;
    this.tesseractService = new TesseractOCRService();
    
    if (provider === 'google-vision' && process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      this.googleVisionService = new GoogleVisionOCRService();
    }
  }

  async processScheduleImage(imageData: string | File | Buffer) {
    let extractedText: string;

    if (this.provider === 'google-vision' && this.googleVisionService) {
      // Convert to Buffer if needed
      let buffer: Buffer;
      if (imageData instanceof Buffer) {
        buffer = imageData;
      } else if (typeof imageData === 'string') {
        // Assume base64 string
        const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
        buffer = Buffer.from(base64Data, 'base64');
      } else {
        // File object - convert to buffer
        const arrayBuffer = await imageData.arrayBuffer();
        buffer = Buffer.from(arrayBuffer);
      }
      
      extractedText = await this.googleVisionService.extractTextFromImage(buffer);
      return this.googleVisionService.parseScheduleText(extractedText);
    } else {
      // Use Tesseract
      extractedText = await this.tesseractService.extractTextFromImage(imageData);
      return this.tesseractService.parseScheduleText(extractedText);
    }
  }

  // Allow manual text parsing for when users want to correct OCR results
  parseText(text: string) {
    if (this.provider === 'google-vision' && this.googleVisionService) {
      return this.googleVisionService.parseScheduleText(text);
    }
    return this.tesseractService.parseScheduleText(text);
  }
}

export type { ParsedSchedule, ParsedClass } from './types';