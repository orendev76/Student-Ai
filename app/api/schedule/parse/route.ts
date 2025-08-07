import { NextRequest, NextResponse } from 'next/server';
import { AIScheduleDetector } from '@/lib/ocr/ai-schedule-detector';
import { FastServerOCR } from '@/lib/ocr/fast-server-ocr';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload an image or PDF.' },
        { status: 400 }
      );
    }

    console.log('Processing schedule image:', file.name, file.size);
    
    const startTime = Date.now();
    let parsedSchedule;
    let processingMethod = 'ocr';

    // Check if we should use quick parse (demo mode)
    const useQuickParse = process.env.USE_QUICK_PARSE === 'true';
    
    if (useQuickParse) {
      // Demo mode - use AI detector for instant results
      console.log('Using AI detection (demo mode)');
      const detector = new AIScheduleDetector();
      parsedSchedule = await detector.detectSchedule(file);
      processingMethod = 'ai-demo';
      
      // Add delay to simulate processing
      await new Promise(resolve => setTimeout(resolve, 1000));
    } else {
      // Real mode - use fast server OCR for quick processing
      console.log('Using fast server OCR to read your schedule');
      const ocrService = new FastServerOCR();
      
      try {
        parsedSchedule = await ocrService.processScheduleImage(file);
        processingMethod = 'fast-ocr';
      } catch (ocrError) {
        console.error('OCR failed, using fallback:', ocrError);
        
        // If OCR fails, use AI detector as fallback
        const detector = new AIScheduleDetector();
        parsedSchedule = await detector.detectSchedule(file);
        processingMethod = 'ai-fallback';
      }
    }
    
    const processingTime = Date.now() - startTime;
    console.log(`Schedule processing completed in ${processingTime}ms using ${processingMethod}`);

    // Add processing metadata
    const response = {
      ...parsedSchedule,
      metadata: {
        processingTime,
        processingMethod,
        fileName: file.name,
        fileSize: file.size,
        classCount: parsedSchedule.classes.length,
        confidence: (parsedSchedule as any).confidence,
      }
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error parsing schedule:', error);
    return NextResponse.json(
      { error: 'Failed to parse schedule. Please try again.' },
      { status: 500 }
    );
  }
}