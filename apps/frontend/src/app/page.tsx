import Link from 'next/link';

export default function Home() {
  return (
    <main className="container mx-auto">
      <div className="min-h-screen flex flex-col items-center justify-center space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-bold text-slate-900">
            AI Code Review Companion
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl">
            Advanced AI-powered code reviews for your open-source projects.
            Automated insights, security scanning, and performance optimization.
          </p>
        </div>

        <div className="flex gap-4">
          <Link
            href="/auth/signin"
            className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition"
          >
            Sign In with GitHub
          </Link>
          <Link
            href="/pricing"
            className="px-6 py-3 border border-slate-300 text-slate-900 rounded-lg hover:border-slate-400 transition"
          >
            View Pricing
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-8 mt-12 w-full">
          {[
            { title: 'Smart Reviews', desc: 'AI analyzes code quality, security, and performance' },
            { title: 'Real-time Feedback', desc: 'Instant review suggestions on every pull request' },
            { title: 'Team Analytics', desc: 'Track code quality trends and team metrics' },
          ].map((feature) => (
            <div key={feature.title} className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-slate-600">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
