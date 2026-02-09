'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ExternalLink, CheckCircle, AlertCircle, Bug, Zap, Code2 } from 'lucide-react';

interface ReviewDetail {
  id: string;
  pullRequestTitle: string;
  pullRequestNumber: number;
  pullRequestUrl: string;
  score: number;
  status: string;
  createdAt: string;
  repository: {
    name: string;
    fullName: string;
  };
  issues: ReviewIssue[];
  summary: string;
  recommendations: string[];
}

interface ReviewIssue {
  id: string;
  type: 'security' | 'performance' | 'quality' | 'practice';
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  lineNumber?: number;
  suggestedFix?: string;
}

export default function ReviewDetailsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const reviewId = searchParams.get('id');

  const [review, setReview] = useState<ReviewDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (status === 'authenticated' && reviewId) {
      fetchReviewDetails();
    }
  }, [status, reviewId, router]);

  const fetchReviewDetails = async () => {
    try {
      setLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

      const res = await fetch(`${apiUrl}/api/reviews/${reviewId}`, {
        headers: {
          'Authorization': `Bearer ${session?.accessToken || ''}`,
        },
      });

      if (res.ok) {
        setReview(await res.json());
      }
    } catch (err) {
      console.error('Error fetching review:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading review details...</p>
        </div>
      </div>
    );
  }

  if (!review) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <p className="text-slate-400">Review not found</p>
        </div>
      </div>
    );
  }

  const getIssueIcon = (type: string) => {
    switch (type) {
      case 'security': return <AlertCircle className="w-5 h-5 text-red-400" />;
      case 'performance': return <Zap className="w-5 h-5 text-yellow-400" />;
      case 'quality': return <Code2 className="w-5 h-5 text-blue-400" />;
      case 'practice': return <CheckCircle className="w-5 h-5 text-emerald-400" />;
      default: return <Bug className="w-5 h-5 text-slate-400" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default: return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 9) return 'text-emerald-400';
    if (score >= 8) return 'text-blue-400';
    if (score >= 7) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="bg-slate-900 border-b border-slate-700">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-400 hover:text-white transition">
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <a href="/dashboard" className="text-slate-400 hover:text-white transition">Dashboard</a>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 mb-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-slate-400 text-sm">{review.repository.fullName}</p>
              <h1 className="text-3xl font-bold text-white mt-1">{review.pullRequestTitle || `PR #${review.pullRequestNumber}`}</h1>
            </div>
            <div className="text-right">
              <p className={`text-4xl font-bold ${getScoreColor(review.score)}`}>{review.score.toFixed(1)}</p>
              <p className="text-slate-400 text-sm mt-1">Code Quality Score</p>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-6 pt-6 border-t border-slate-700">
            <a 
              href={review.pullRequestUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-blue-400 hover:text-blue-300"
            >
              View on GitHub <ExternalLink className="w-4 h-4" />
            </a>
            <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
              review.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
              review.status === 'in_progress' ? 'bg-blue-500/20 text-blue-400' :
              'bg-slate-500/20 text-slate-400'
            }`}>
              {review.status.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Summary */}
        {review.summary && (
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 mb-8">
            <h2 className="text-xl font-bold text-white mb-4">Summary</h2>
            <p className="text-slate-300 leading-relaxed">{review.summary}</p>
          </div>
        )}

        {/* Issues */}
        {review.issues && review.issues.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-white mb-4">Issues Found ({review.issues.length})</h2>

            <div className="space-y-4">
              {review.issues.map((issue) => (
                <div key={issue.id} className={`bg-slate-800 border rounded-xl p-6 ${getSeverityColor(issue.severity)}`}>
                  <div className="flex items-start gap-4">
                    <div className="mt-1">
                      {getIssueIcon(issue.type)}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-bold text-white">{issue.title}</h3>
                        <span className={`px-3 py-1 text-xs font-medium rounded capitalize ${getSeverityColor(issue.severity)}`}>
                          {issue.severity}
                        </span>
                      </div>

                      <p className="text-slate-300 mb-3">{issue.description}</p>

                      {issue.lineNumber && (
                        <p className="text-sm text-slate-400 mb-3">📍 Line {issue.lineNumber}</p>
                      )}

                      {issue.suggestedFix && (
                        <div className="bg-slate-900/50 rounded-lg p-3 mt-3 border border-slate-700">
                          <p className="text-xs font-semibold text-slate-300 mb-2">Suggested Fix:</p>
                          <code className="text-sm text-emerald-400 font-mono whitespace-pre-wrap break-words">
                            {issue.suggestedFix}
                          </code>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {review.recommendations && review.recommendations.length > 0 && (
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-4">Recommendations</h2>

            <ul className="space-y-3">
              {review.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-300">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
