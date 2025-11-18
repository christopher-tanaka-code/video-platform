import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import connectDB from '@/lib/mongodb';
import Progress from '@/models/Progress';
import Lesson from '@/models/Lesson';
import { authOptions } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get('courseId');

    const query: any = { user: (session.user as any).id };
    if (courseId) query.course = courseId;

    const progress = await Progress.find(query)
      .populate('course', 'title thumbnail')
      .populate('lastAccessedLesson', 'title');

    return NextResponse.json({ progress });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { courseId, lessonId, completed } = await req.json();
    if (!courseId || !lessonId) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    await connectDB();
    const userId = (session.user as any).id;
    let progress = await Progress.findOne({ user: userId, course: courseId });

    if (!progress) return NextResponse.json({ error: 'Progress not found' }, { status: 404 });

    progress.lastAccessedLesson = lessonId;
    progress.lastAccessedAt = new Date();

    if (completed && !progress.completedLessons.includes(lessonId)) {
      progress.completedLessons.push(lessonId);
      const totalLessons = await Lesson.countDocuments({ course: courseId });
      progress.completionPercentage = Math.round((progress.completedLessons.length / totalLessons) * 100);

      if (progress.completionPercentage === 100) {
        progress.completedAt = new Date();
      }
    }

    await progress.save();
    return NextResponse.json({ progress });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
