import Link from 'next/link';
import { BookOpen, Users, Award, TrendingUp } from 'lucide-react';

const features = [
  { icon: BookOpen, title: 'Expert Instructors', desc: 'Learn from industry pros', color: 'blue' },
  { icon: Users, title: 'Interactive Learning', desc: 'Engage with rich content', color: 'purple' },
  { icon: Award, title: 'Certificates', desc: 'Showcase your achievements', color: 'green' },
  { icon: TrendingUp, title: 'Track Progress', desc: 'Monitor your journey', color: 'orange' },
];

export default function Home() {
  return (
    <div>
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-6">Learn Without Limits</h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Discover courses taught by expert instructors. Start learning today.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/courses" className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100">
              Explore Courses
            </Link>
            <Link href="/auth/signup" className="border-2 border-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600">
              Sign Up Free
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Why EduPlatform?</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="text-center">
                <div className={`bg-${color}-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <Icon className={`h-8 w-8 text-${color}-600`} />
                </div>
                <h3 className="text-xl font-semibold mb-2">{title}</h3>
                <p className="text-gray-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gray-100 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start?</h2>
          <p className="text-gray-600 mb-8">Join thousands of learners today</p>
          <Link href="/auth/signup" className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 inline-block">
            Get Started
          </Link>
        </div>
      </section>
    </div>
  );
}
