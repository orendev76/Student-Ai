import Link from "next/link";
import { Calendar, Upload, Clock, Shield } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Hero Section */}
      <div className="relative isolate px-6 pt-14 lg:px-8">
        <div className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
              Student Schedule Calendar
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Transform your paper class schedule into a digital calendar in minutes. 
              Simply upload a photo of your schedule and we'll automatically sync it 
              with your Google Calendar.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                href="/schedule/upload"
                className="rounded-md bg-blue-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Get Started
              </Link>
              <Link href="#features" className="text-sm font-semibold leading-6 text-gray-900">
                Learn more <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl lg:text-center">
            <h2 className="text-base font-semibold leading-7 text-blue-600">
              Simple & Efficient
            </h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Everything you need to digitize your schedule
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-4xl">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-2 lg:gap-y-16">
              <div className="relative pl-16">
                <dt className="text-base font-semibold leading-7 text-gray-900">
                  <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
                    <Upload className="h-6 w-6 text-white" />
                  </div>
                  Easy Upload
                </dt>
                <dd className="mt-2 text-base leading-7 text-gray-600">
                  Take a photo or upload a PDF of your class schedule. Our OCR technology 
                  automatically extracts your classes, periods, and room numbers.
                </dd>
              </div>
              <div className="relative pl-16">
                <dt className="text-base font-semibold leading-7 text-gray-900">
                  <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
                    <Clock className="h-6 w-6 text-white" />
                  </div>
                  Automatic Bell Schedule
                </dt>
                <dd className="mt-2 text-base leading-7 text-gray-600">
                  We maintain bell schedules for schools. Your classes are automatically 
                  mapped to the correct start and end times.
                </dd>
              </div>
              <div className="relative pl-16">
                <dt className="text-base font-semibold leading-7 text-gray-900">
                  <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
                    <Calendar className="h-6 w-6 text-white" />
                  </div>
                  Google Calendar Sync
                </dt>
                <dd className="mt-2 text-base leading-7 text-gray-600">
                  Connect your Google account and we'll add your classes as recurring 
                  events with the right times, locations, and descriptions.
                </dd>
              </div>
              <div className="relative pl-16">
                <dt className="text-base font-semibold leading-7 text-gray-900">
                  <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
                    <Shield className="h-6 w-6 text-white" />
                  </div>
                  Privacy First
                </dt>
                <dd className="mt-2 text-base leading-7 text-gray-600">
                  Your data is encrypted and secure. We only store what's necessary 
                  and you can delete your information anytime.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-blue-600">
        <div className="px-6 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to digitize your schedule?
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-blue-100">
              Join thousands of students who have already simplified their school life.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                href="/schedule/upload"
                className="rounded-md bg-white px-3.5 py-2.5 text-sm font-semibold text-blue-600 shadow-sm hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Upload Schedule
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}