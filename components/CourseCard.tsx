import Link from 'next/link';
import { Users, BookOpen } from 'lucide-react';

interface CourseCardProps {
  course: {
    _id: string;
    title: string;
    description: string;
    thumbnail: string;
    category: string;
    level: string;
    price: number;
    isPaid: boolean;
    instructor: { name: string };
    enrolledStudents: any[];
  };
}

export default function CourseCard({ course }: CourseCardProps) {
  return (
    <Link href={`/courses/${course._id}`} className="block bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow overflow-hidden">
      <div className="relative h-48 bg-gradient-to-r from-blue-500 to-purple-600">
        {course.thumbnail ? (
          <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
        ) : (
          <div className="flex items-center justify-center h-full">
            <BookOpen className="h-20 w-20 text-white opacity-50" />
          </div>
        )}
        <span className="absolute top-2 right-2 bg-white px-2 py-1 rounded text-xs font-semibold">
          {course.isPaid ? `$${course.price}` : 'FREE'}
        </span>
      </div>

      <div className="p-5">
        <div className="flex justify-between mb-2">
          <span className="text-xs font-semibold text-blue-600 uppercase">{course.category}</span>
          <span className="text-xs text-gray-500 capitalize">{course.level}</span>
        </div>

        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">{course.title}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>

        <div className="flex justify-between text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{course.enrolledStudents?.length || 0}</span>
          </div>
          <span className="text-xs">{course.instructor.name}</span>
        </div>
      </div>
    </Link>
  );
}

