import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import connectDB from '@/lib/mongodb';
import Lesson from '@/models/Lesson';
import Course from '@/models/Course';
import { authOptions } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'instructor') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, description, videoUrl, duration, courseId, sectionId, order, isFree } = await req.json();
    if (!title || !videoUrl || !courseId) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    await connectDB();
    const course = await Course.findById(courseId);
    if (!course || course.instructor.toString() !== (session.user as any).id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const lesson = await Lesson.create({
      title,
      description: description || '',
      videoUrl,
      duration: duration || 0,
      course: courseId,
      order: order || 0,
      isFree: isFree || false,
    });

    if (sectionId) {
      const section = course.sections.id(sectionId);
      if (section) {
        section.lessons.push(lesson._id);
        await course.save();
      }
    }

    return NextResponse.json({ lesson }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
