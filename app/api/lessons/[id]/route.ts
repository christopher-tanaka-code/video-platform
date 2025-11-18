import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import connectDB from '@/lib/mongodb';
import Lesson from '@/models/Lesson';
import Course from '@/models/Course';
import { authOptions } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const lesson = await Lesson.findById(params.id).populate('course', 'title instructor');
    if (!lesson) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ lesson });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'instructor') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const lesson = await Lesson.findById(params.id).populate('course');
    if (!lesson) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (lesson.course.instructor.toString() !== (session.user as any).id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updates = await req.json();
    const updatedLesson = await Lesson.findByIdAndUpdate(params.id, updates, { new: true });
    return NextResponse.json({ lesson: updatedLesson });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'instructor') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const lesson = await Lesson.findById(params.id).populate('course');
    if (!lesson) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (lesson.course.instructor.toString() !== (session.user as any).id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await Course.updateMany(
      { 'sections.lessons': params.id },
      { $pull: { 'sections.$[].lessons': params.id } }
    );
    await Lesson.findByIdAndDelete(params.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
