import type { Metadata } from 'next';
import { AuthProvider } from './providers';
import '../../styles/globals.css';

export const metadata: Metadata = {
  title: 'AI Code Reviewer',
  description: 'Advanced AI-powered code review for open source projects',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <div className="min-h-screen bg-slate-50">
            {children}
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
