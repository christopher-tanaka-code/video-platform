import NextAuth from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: 'student' | 'instructor' | 'admin';
    };
  }

  interface User {
    role: 'student' | 'instructor' | 'admin';
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: 'student' | 'instructor' | 'admin';
    id: string;
  }
}

