'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { BookOpen, User, LogOut, LayoutDashboard } from 'lucide-react';

export default function Navbar() {
  const { data: session } = useSession();
  const isInstructor = session?.user.role === 'instructor';
  const isStudent = session?.user.role === 'student';

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <BookOpen className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold">EduPlatform</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/courses" className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">
              Courses
            </Link>

            {session ? (
              <>
                {isInstructor && (
                  <Link href="/instructor/dashboard" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Instructor</span>
                  </Link>
                )}

                {isStudent && (
                  <Link href="/student/dashboard" className="flex items-center gap-1 text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">
                    <User className="h-4 w-4" />
                    <span>My Learning</span>
                  </Link>
                )}

                <button onClick={() => signOut({ callbackUrl: '/' })} className="flex items-center gap-1 text-gray-700 hover:text-red-600 px-3 py-2 text-sm font-medium">
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/signin" className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">
                  Sign In
                </Link>
                <Link href="/auth/signup" className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-md text-sm font-medium">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

