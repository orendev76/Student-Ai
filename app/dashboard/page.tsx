'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Calendar, Upload, Clock, User, LogOut } from 'lucide-react';
import { signOut } from 'next-auth/react';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    router.push('/auth/signin');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">Student Schedule Dashboard</h1>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5 text-gray-400" />
                <span className="text-sm text-gray-700">{session?.user?.email}</span>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="flex items-center space-x-2 text-sm text-gray-500 hover:text-gray-700"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Welcome back{session?.user?.name ? `, ${session.user.name}` : ''}!</h2>
          <p className="mt-2 text-gray-600">Manage your class schedules and sync them with Google Calendar.</p>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/schedule/upload"
            className="group relative rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
          >
            <div>
              <span className="inline-flex rounded-lg bg-blue-50 p-3 text-blue-600 group-hover:bg-blue-100">
                <Upload className="h-6 w-6" />
              </span>
            </div>
            <div className="mt-4">
              <h3 className="text-lg font-medium text-gray-900">Upload New Schedule</h3>
              <p className="mt-2 text-sm text-gray-500">
                Take a photo or upload a PDF of your class schedule to get started.
              </p>
            </div>
            <span className="absolute right-6 top-6 text-gray-400 group-hover:text-gray-600">
              →
            </span>
          </Link>

          <Link
            href="/schedules"
            className="group relative rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
          >
            <div>
              <span className="inline-flex rounded-lg bg-green-50 p-3 text-green-600 group-hover:bg-green-100">
                <Calendar className="h-6 w-6" />
              </span>
            </div>
            <div className="mt-4">
              <h3 className="text-lg font-medium text-gray-900">My Schedules</h3>
              <p className="mt-2 text-sm text-gray-500">
                View and manage your saved class schedules.
              </p>
            </div>
            <span className="absolute right-6 top-6 text-gray-400 group-hover:text-gray-600">
              →
            </span>
          </Link>

          <Link
            href="/bell-schedules"
            className="group relative rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
          >
            <div>
              <span className="inline-flex rounded-lg bg-purple-50 p-3 text-purple-600 group-hover:bg-purple-100">
                <Clock className="h-6 w-6" />
              </span>
            </div>
            <div className="mt-4">
              <h3 className="text-lg font-medium text-gray-900">Bell Schedules</h3>
              <p className="mt-2 text-sm text-gray-500">
                View or update your school's bell schedule times.
              </p>
            </div>
            <span className="absolute right-6 top-6 text-gray-400 group-hover:text-gray-600">
              →
            </span>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="mt-12">
          <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
          <div className="mt-4 rounded-lg border border-gray-200 bg-white p-6">
            <p className="text-sm text-gray-500">No recent activity. Upload your first schedule to get started!</p>
          </div>
        </div>
      </main>
    </div>
  );
}