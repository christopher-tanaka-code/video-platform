'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { BookOpen, Clock, Users, Award, Play } from 'lucide-react';

export default function CourseDetailPage({ params }: { params: { id: string } }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    fetchCourse();
  }, [params.id]);

  const fetchCourse = async () => {
    try {
      const response = await fetch(`/api/courses/${params.id}`);
      const data = await response.json();
      setCourse(data.course);
      
      if (session) {
        const userId = (session.user as any).id;
        setIsEnrolled(data.course.enrolledStudents.includes(userId));
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!session) {
      router.push('/auth/signin');
      return;
    }

    setEnrolling(true);
    try {
      const response = await fetch(`/api/courses/${params.id}/enroll`, {
        method: 'POST',
      });

      if (response.ok) {
        setIsEnrolled(true);
        alert('Successfully enrolled!');
        fetchCourse();
      } else {
        const data = await response.json();
        alert(data.error || 'Enrollment failed');
      }
    } catch (error) {
      alert('An error occurred');
    } finally {
      setEnrolling(false);
    }
  };

  const handleStartCourse = () => {
    if (course.sections && course.sections.length > 0 && course.sections[0].lessons.length > 0) {
      const firstLesson = course.sections[0].lessons[0];
      router.push(`/courses/${params.id}/lessons/${firstLesson._id}`);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-center text-gray-600">Course not found</p>
      </div>
    );
  }

  const totalLessons = course.sections.reduce((acc: number, section: any) => acc + section.lessons.length, 0);

  return (
    <div>
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <div className="mb-4">
                <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm font-semibold uppercase">
                  {course.category}
                </span>
              </div>
              <h1 className="text-4xl font-bold mb-4">{course.title}</h1>
              <p className="text-xl mb-6">{course.description}</p>

              <div className="flex items-center space-x-6 text-sm">
                <div className="flex items-center space-x-2">
                  <Users className="h-5 w-5" />
                  <span>{course.enrolledStudents.length} students</span>
                </div>
                <div className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5" />
                  <span>{totalLessons} lessons</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Award className="h-5 w-5" />
                  <span className="capitalize">{course.level}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-xl p-6 text-gray-900 h-fit">
              <div className="text-center mb-6">
                {course.isPaid ? (
                  <div>
                    <p className="text-4xl font-bold text-blue-600">${course.price}</p>
                    <p className="text-gray-600">One-time payment</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-4xl font-bold text-green-600">FREE</p>
                    <p className="text-gray-600">Full access</p>
                  </div>
                )}
              </div>

              {isEnrolled ? (
                <button
                  onClick={handleStartCourse}
                  className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-green-700 transition flex items-center justify-center space-x-2"
                >
                  <Play className="h-5 w-5" />
                  <span>Continue Learning</span>
                </button>
              ) : (
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {enrolling ? 'Enrolling...' : 'Enroll Now'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">About This Course</h2>
              <p className="text-gray-700 leading-relaxed">{course.description}</p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">Instructor</h2>
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-semibold mb-2">{course.instructor.name}</h3>
                <p className="text-gray-600">{course.instructor.email}</p>
                {course.instructor.bio && (
                  <p className="mt-4 text-gray-700">{course.instructor.bio}</p>
                )}
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">Course Curriculum</h2>
              <div className="space-y-4">
                {course.sections.map((section: any, idx: number) => (
                  <div key={idx} className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-xl font-semibold mb-4">
                      Section {idx + 1}: {section.title}
                    </h3>
                    <div className="space-y-2">
                      {section.lessons.map((lesson: any) => (
                        <div
                          key={lesson._id}
                          className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-md"
                        >
                          <div className="flex items-center space-x-3">
                            <Play className="h-5 w-5 text-gray-400" />
                            <span className="text-gray-700">{lesson.title}</span>
                          </div>
                          {lesson.isFree && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                              Free Preview
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div>
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h3 className="text-lg font-semibold mb-4">This course includes:</h3>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5 text-blue-600" />
                  <span>{totalLessons} video lessons</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <span>Lifetime access</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Award className="h-5 w-5 text-blue-600" />
                  <span>Certificate of completion</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

