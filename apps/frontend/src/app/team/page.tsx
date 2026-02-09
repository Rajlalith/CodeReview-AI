'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Users, TrendingUp, AlertCircle, Zap, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  reviews: number;
  averageScore: number;
  issuesFound: number;
}

interface TeamStats {
  totalMembers: number;
  totalReviews: number;
  completedReviews: number;
  averageScore: number;
  members: TeamMember[];
}

export default function TeamPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<TeamStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchTeamStats();
    }
  }, [status]);

  async function fetchTeamStats() {
    try {
      const response = await fetch('/api/team/analytics');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching team stats:', error);
    } finally {
      setLoading(false);
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-slate-400">Loading team analytics...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Link href="/dashboard" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 text-center">
            <AlertCircle className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
            <p className="text-slate-300">Team data not available</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Link href="/dashboard" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-4 inline-block">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-3 rounded-lg">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Team Analytics</h1>
              <p className="text-slate-400">Comprehensive team performance metrics</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Team Members</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.totalMembers}</p>
              </div>
              <Users className="w-10 h-10 text-purple-500 opacity-20" />
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Total Reviews</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.totalReviews}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-blue-500 opacity-20" />
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Completed</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.completedReviews}</p>
              </div>
              <Zap className="w-10 h-10 text-emerald-500 opacity-20" />
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Avg Score</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.averageScore.toFixed(1)}</p>
              </div>
              <AlertCircle className="w-10 h-10 text-yellow-500 opacity-20" />
            </div>
          </div>
        </div>

        {/* Team Members Table */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-700">
            <h2 className="text-lg font-bold text-white">Team Members Performance</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-700/50">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Member</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Reviews</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Avg Score</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Issues Found</th>
                </tr>
              </thead>
              <tbody>
                {stats.members.map((member) => (
                  <tr key={member.id} className="border-t border-slate-700 hover:bg-slate-700/30 transition">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-white">{member.name}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-400">{member.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-white">{member.reviews}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-sm font-bold ${
                        member.averageScore >= 80 ? 'text-emerald-400' :
                        member.averageScore >= 60 ? 'text-yellow-400' :
                        'text-red-400'
                      }`}>
                        {member.averageScore.toFixed(1)}/100
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-300">{member.issuesFound}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Performance Tips */}
        <div className="mt-8 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">💡 Team Performance Tips</h3>
          <ul className="space-y-2 text-slate-300">
            <li>• Set team code quality benchmarks and track progress toward them</li>
            <li>• Schedule code review sessions to share best practices and learnings</li>
            <li>• Use metrics to identify training opportunities for team members</li>
            <li>• Celebrate improvements and high-performing reviewers</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
