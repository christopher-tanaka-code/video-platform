import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import connectDB from '@/lib/mongodb';
import Course from '@/models/Course';
import Progress from '@/models/Progress';
import { authOptions } from '@/lib/auth';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const course = await Course.findById(params.id);
    if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 });

    const userId = (session.user as any).id;
    if (course.enrolledStudents.includes(userId)) {
      return NextResponse.json({ error: 'Already enrolled' }, { status: 400 });
    }

    course.enrolledStudents.push(userId);
    await course.save();

    await Progress.create({
      user: userId,
      course: params.id,
      completedLessons: [],
      completionPercentage: 0,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
