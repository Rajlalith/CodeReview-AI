'use client';

import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function SignIn() {
  const router = useRouter();

  const handleGitHubSignIn = async () => {
    try {
      const result = await signIn('github', { 
        redirect: true,
        callbackUrl: '/dashboard'
      });
      
      if (result?.error) {
        console.error('Sign in error:', result.error);
      } else if (result?.ok) {
        console.log('Sign in successful');
      }
    } catch (error) {
      console.error('Sign in failed:', error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        <h1 className="text-3xl font-bold text-center mb-8">Sign In</h1>

        <button
          onClick={handleGitHubSignIn}
          className="w-full bg-slate-900 text-white py-3 rounded-lg hover:bg-slate-800 transition font-semibold flex items-center justify-center gap-2"
        >
          <span>Sign in with GitHub</span>
        </button>

        <p className="text-center text-slate-600 text-sm mt-6">
          By signing in, you agree to our{' '}
          <Link href="/terms" className="text-primary hover:underline">
            Terms of Service
          </Link>
        </p>
      </div>
    </div>
  );
}
