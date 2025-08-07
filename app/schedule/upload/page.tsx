'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ScheduleUpload } from '@/components/schedule/ScheduleUpload';
import { ScheduleReview } from '@/components/schedule/ScheduleReview';
import { ParsedSchedule } from '@/lib/ocr';
import { ArrowLeft, ArrowRight } from 'lucide-react';

type Step = 'upload' | 'review' | 'bell-schedule' | 'complete';

export default function ScheduleUploadPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>('upload');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [parsedSchedule, setParsedSchedule] = useState<ParsedSchedule | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingTime, setProcessingTime] = useState<number | null>(null);

  const handleFileSelect = async (file: File) => {
    setUploadedFile(file);
    setError(null);
    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/schedule/parse', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to parse schedule');
      }

      const data = await response.json();
      setParsedSchedule(data);
      setProcessingTime(data.metadata?.processingTime || null);
      setCurrentStep('review');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleScheduleConfirm = async (data: {
    schoolName?: string;
    term?: string;
    classes: ParsedSchedule['classes'];
  }) => {
    setIsProcessing(true);
    setError(null);

    try {
      const response = await fetch('/api/schedule/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          uploadedFile: uploadedFile?.name,
          parsedData: parsedSchedule,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save schedule');
      }

      const result = await response.json();
      
      // Check if we need to get bell schedule
      if (result.needsBellSchedule) {
        setCurrentStep('bell-schedule');
      } else {
        // Proceed to calendar sync
        router.push(`/schedule/${result.scheduleId}/sync`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsProcessing(false);
    }
  };

  const steps = [
    { id: 'upload', name: 'Upload Schedule', completed: currentStep !== 'upload' },
    { id: 'review', name: 'Review & Edit', completed: ['bell-schedule', 'complete'].includes(currentStep) },
    { id: 'bell-schedule', name: 'Bell Schedule', completed: currentStep === 'complete' },
    { id: 'complete', name: 'Complete', completed: false },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Progress Steps */}
        <nav aria-label="Progress" className="mb-8">
          <ol className="flex items-center justify-between">
            {steps.map((step, stepIdx) => (
              <li key={step.id} className="relative flex-1">
                {stepIdx !== steps.length - 1 && (
                  <div
                    className="absolute left-0 top-4 -ml-px mt-0.5 h-0.5 w-full bg-gray-300"
                    aria-hidden="true"
                  >
                    <div
                      className={`h-full transition-all ${
                        step.completed ? 'bg-blue-600' : 'bg-transparent'
                      }`}
                    />
                  </div>
                )}
                <div className="group relative flex items-start">
                  <span className="flex h-9 items-center">
                    <span
                      className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full ${
                        step.completed
                          ? 'bg-blue-600'
                          : step.id === currentStep
                          ? 'border-2 border-blue-600 bg-white'
                          : 'border-2 border-gray-300 bg-white'
                      }`}
                    >
                      {step.completed ? (
                        <svg
                          className="h-5 w-5 text-white"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      ) : (
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            step.id === currentStep ? 'bg-blue-600' : 'bg-transparent'
                          }`}
                        />
                      )}
                    </span>
                  </span>
                  <span className="ml-4 flex min-w-0 flex-col">
                    <span
                      className={`text-sm font-medium ${
                        step.completed || step.id === currentStep
                          ? 'text-gray-900'
                          : 'text-gray-500'
                      }`}
                    >
                      {step.name}
                    </span>
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </nav>

        {/* Main Content */}
        <div className="rounded-lg bg-white p-6 shadow">
          {error && (
            <div className="mb-6 rounded-md bg-red-50 p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {currentStep === 'upload' && (
            <div>
              <h2 className="mb-4 text-2xl font-bold text-gray-900">
                Upload Your Class Schedule
              </h2>
              <p className="mb-6 text-gray-600">
                Take a photo or scan your printed class schedule and upload it here. We'll
                automatically extract your classes and periods.
              </p>
              <ScheduleUpload
                onFileSelect={handleFileSelect}
                isProcessing={isProcessing}
              />
            </div>
          )}

          {currentStep === 'review' && parsedSchedule && (
            <div>
              <h2 className="mb-4 text-2xl font-bold text-gray-900">
                Review Your Schedule
              </h2>
              <p className="mb-6 text-gray-600">
                Please review the extracted information and make any necessary corrections.
              </p>
              {processingTime && parsedSchedule && (
                <div className="mb-4 rounded-md bg-green-50 p-4">
                  <div className="text-sm text-green-800">
                    <p>✓ Schedule processed in {processingTime}ms</p>
                    {(parsedSchedule as any).metadata?.processingMethod === 'fast-ocr' && (
                      <p>• Fast OCR processing with smart detection</p>
                    )}
                    {(parsedSchedule as any).metadata?.processingMethod === 'ai-demo' && (
                      <p>• Demo mode - instant results</p>
                    )}
                    {(parsedSchedule as any).metadata?.confidence && (
                      <p>• Confidence: {Math.round((parsedSchedule as any).metadata.confidence)}%</p>
                    )}
                  </div>
                </div>
              )}
              <ScheduleReview
                schoolName={parsedSchedule.schoolName}
                term={parsedSchedule.term}
                classes={parsedSchedule.classes}
                onConfirm={handleScheduleConfirm}
                onCancel={() => {
                  setCurrentStep('upload');
                  setParsedSchedule(null);
                }}
              />
            </div>
          )}

          {currentStep === 'bell-schedule' && (
            <div>
              <h2 className="mb-4 text-2xl font-bold text-gray-900">
                Bell Schedule Required
              </h2>
              <p className="mb-6 text-gray-600">
                We need your school's bell schedule to know when each period starts and ends.
              </p>
              {/* Bell schedule component will be added here */}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}