'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import ReactPlayer from 'react-player';
import { ChevronLeft, ChevronRight, CheckCircle, Circle, BookOpen } from 'lucide-react';

export default function LessonPage({ 
  params 
}: { 
  params: { id: string; lessonId: string } 
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [currentLesson, setCurrentLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<any>(null);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    if (session) {
      fetchCourseAndProgress();
    }
  }, [params.id, params.lessonId, session]);

  const fetchCourseAndProgress = async () => {
    try {
      // Fetch course data
      const courseResponse = await fetch(`/api/courses/${params.id}`);
      const courseData = await courseResponse.json();
      setCourse(courseData.course);

      // Find current lesson
      let foundLesson = null;
      for (const section of courseData.course.sections) {
        foundLesson = section.lessons.find((l: any) => l._id === params.lessonId);
        if (foundLesson) break;
      }
      setCurrentLesson(foundLesson);

      // Fetch progress
      const progressResponse = await fetch(`/api/progress?courseId=${params.id}`);
      const progressData = await progressResponse.json();
      
      if (progressData.progress && progressData.progress.length > 0) {
        const courseProgress = progressData.progress[0];
        setProgress(courseProgress);
        setIsCompleted(courseProgress.completedLessons.includes(params.lessonId));
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const markAsComplete = async () => {
    try {
      const response = await fetch('/api/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          courseId: params.id,
          lessonId: params.lessonId,
          completed: true,
        }),
      });

      if (response.ok) {
        setIsCompleted(true);
        fetchCourseAndProgress();
      }
    } catch (error) {
    }
  };

  const navigateToLesson = (lessonId: string) => {
    router.push(`/courses/${params.id}/lessons/${lessonId}`);
  };

  const getAdjacentLessons = () => {
    if (!course) return { prev: null, next: null };

    const allLessons: any[] = [];
    course.sections.forEach((section: any) => {
      section.lessons.forEach((lesson: any) => {
        allLessons.push(lesson);
      });
    });

    const currentIndex = allLessons.findIndex((l) => l._id === params.lessonId);
    
    return {
      prev: currentIndex > 0 ? allLessons[currentIndex - 1] : null,
      next: currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null,
    };
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!course || !currentLesson) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-center text-gray-600">Lesson not found</p>
      </div>
    );
  }

  const { prev, next } = getAdjacentLessons();

  return (
    <div className="flex h-screen bg-gray-100">
      <div className="w-80 bg-white shadow-lg overflow-y-auto">
        <div className="p-6 border-b">
          <button
            onClick={() => router.push(`/courses/${params.id}`)}
            className="text-blue-600 hover:text-blue-700 flex items-center space-x-2 mb-4"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Back to Course</span>
          </button>
          <h2 className="text-xl font-bold text-gray-900">{course.title}</h2>
          {progress && (
            <div className="mt-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Progress</span>
                <span>{progress.completionPercentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${progress.completionPercentage}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4">
          {course.sections.map((section: any, sectionIdx: number) => (
            <div key={sectionIdx} className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">
                {section.title}
              </h3>
              <div className="space-y-1">
                {section.lessons.map((lesson: any) => {
                  const completed = progress?.completedLessons.includes(lesson._id);
                  const isCurrent = lesson._id === params.lessonId;

                  return (
                    <button
                      key={lesson._id}
                      onClick={() => navigateToLesson(lesson._id)}
                      className={`w-full text-left p-3 rounded-lg flex items-start space-x-3 transition ${
                        isCurrent
                          ? 'bg-blue-100 border-2 border-blue-600'
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      {completed ? (
                        <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="h-5 w-5 text-gray-400 flex-shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {lesson.title}
                        </p>
                        {lesson.duration > 0 && (
                          <p className="text-xs text-gray-500">
                            {Math.floor(lesson.duration / 60)} min
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-8">
          <div className="bg-black rounded-lg overflow-hidden mb-6" style={{ aspectRatio: '16/9' }}>
            <ReactPlayer
              url={currentLesson.videoUrl}
              controls
              width="100%"
              height="100%"
              playing
            />
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {currentLesson.title}
                </h1>
                {currentLesson.description && (
                  <p className="text-gray-600">{currentLesson.description}</p>
                )}
              </div>
              {!isCompleted && (
                <button
                  onClick={markAsComplete}
                  className="ml-4 bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700 transition flex items-center space-x-2"
                >
                  <CheckCircle className="h-5 w-5" />
                  <span>Mark as Complete</span>
                </button>
              )}
              {isCompleted && (
                <div className="ml-4 bg-green-100 text-green-700 px-6 py-2 rounded-lg font-semibold flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5" />
                  <span>Completed</span>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-4 border-t">
              {prev ? (
                <button
                  onClick={() => navigateToLesson(prev._id)}
                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
                >
                  <ChevronLeft className="h-5 w-5" />
                  <span>Previous: {prev.title}</span>
                </button>
              ) : (
                <div></div>
              )}

              {next ? (
                <button
                  onClick={() => navigateToLesson(next._id)}
                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
                >
                  <span>Next: {next.title}</span>
                  <ChevronRight className="h-5 w-5" />
                </button>
              ) : (
                <div></div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">About this course</h3>
            <p className="text-gray-600 mb-4">{course.description}</p>
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <div className="flex items-center space-x-1">
                <BookOpen className="h-4 w-4" />
                <span>By {course.instructor.name}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

