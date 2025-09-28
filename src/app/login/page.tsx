// src/app/login/page.tsx
import AuthButton from '@/components/auth/AuthButton';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-100">
      <div className="w-full max-w-sm rounded-lg bg-white p-8 shadow-md">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-gray-800">Welcome to Mentora</h1>
          <p className="mt-2 text-gray-500">Sign in to continue your learning journey</p>
        </div>
        <AuthButton />
      </div>
    </div>
  );
}