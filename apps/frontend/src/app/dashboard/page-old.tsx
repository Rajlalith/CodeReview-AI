'use client';

import { useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Code2, GitBranch, AlertCircle, TrendingUp, Settings, Bell, Search, LogOut, Plus, ExternalLink, CheckCircle, Clock, XCircle } from 'lucide-react';

interface User {
  id: string;
  email: string;
  name: string;
  githubLogin: string;
}

interface Subscription {
  id: string;
  tier: string;
  monthlyReviewsUsed: number;
  monthlyReviewQuota: number;
}

interface Repository {
  id: string;
  name: string;
  fullName: string;
  description: string;
  isPrivate: boolean;
  reviewsCount: number;
  avgScore: number;
}

export default function Dashboard() {
  const { data: session } = useSession();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'repositories' | 'reviews' | 'settings'>('overview');
  const stats = [
    { label: 'Total Reviews', value: '1,234', icon: Code2, trend: '+12%' },
    { label: 'This Month', value: '156', icon: TrendingUp, trend: '+8%' },
    { label: 'Avg Score', value: '8.5/10', icon: AlertCircle, trend: 'Excellent' },
    { label: 'Issues Found', value: '2,341', icon: AlertCircle, trend: '-5%' },
  ];

  const recentReviews = [
    { id: 1, repo: 'nextjs-dashboard', pr: '#456', score: 9.2, status: 'Completed', time: '2 hours ago' },
    { id: 2, repo: 'react-components', pr: '#789', score: 8.1, status: 'In Progress', time: '1 hour ago' },
    { id: 3, repo: 'api-server', pr: '#321', score: 7.8, status: 'Completed', time: '4 hours ago' },
    { id: 4, repo: 'mobile-app', pr: '#654', score: 9.5, status: 'Completed', time: '6 hours ago' },
  ];

  const topIssues = [
    { type: 'Performance', count: 245, severity: 'high' },
    { type: 'Security', count: 189, severity: 'critical' },
    { type: 'Code Quality', count: 432, severity: 'medium' },
    { type: 'Best Practices', count: 156, severity: 'low' },
  ];

  const chartData = [
    { name: 'Week 1', reviews: 45, issues: 120 },
    { name: 'Week 2', reviews: 52, issues: 98 },
    { name: 'Week 3', reviews: 48, issues: 110 },
    { name: 'Week 4', reviews: 61, issues: 89 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Top Navigation Bar */}
      <div className="bg-slate-900 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Code2 className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">CodeReview AI</span>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <a href="#" className="text-slate-400 hover:text-white transition">Dashboard</a>
              <a href="#" className="text-slate-400 hover:text-white transition">Reviews</a>
              <a href="#" className="text-slate-400 hover:text-white transition">Repositories</a>
              <a href="#" className="text-slate-400 hover:text-white transition">Analytics</a>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center bg-slate-800 rounded-lg px-3 py-2 gap-2">
              <Search className="w-4 h-4 text-slate-500" />
              <input type="text" placeholder="Search reviews..." className="bg-transparent text-sm text-white placeholder-slate-500 outline-none w-48" />
            </div>
            <button className="relative p-2 text-slate-400 hover:text-white">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button className="p-2 text-slate-400 hover:text-white">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Welcome back! 👋</h1>
          <p className="text-slate-400">Here's your code review analytics for this month</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition group">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-slate-400 text-sm font-medium">{stat.label}</p>
                    <p className="text-3xl font-bold text-white mt-2">{stat.value}</p>
                    <p className="text-emerald-400 text-xs mt-3">{stat.trend}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center group-hover:bg-blue-500/20 transition">
                    <Icon className="w-6 h-6 text-blue-400" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Chart */}
          <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-xl p-6">
            <h2 className="text-lg font-bold text-white mb-6">Activity Overview</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
                <Legend />
                <Line type="monotone" dataKey="reviews" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} />
                <Line type="monotone" dataKey="issues" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Top Issues */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <h2 className="text-lg font-bold text-white mb-6">Top Issues</h2>
            <div className="space-y-4">
              {topIssues.map((issue, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{issue.type}</p>
                    <div className="w-full bg-slate-700 rounded-full h-2 mt-2">
                      <div 
                        className={`h-2 rounded-full ${
                          issue.severity === 'critical' ? 'bg-red-500' :
                          issue.severity === 'high' ? 'bg-orange-500' :
                          issue.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${(issue.count / 432) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-white ml-4">{issue.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Reviews Table */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-700">
            <h2 className="text-lg font-bold text-white">Recent Reviews</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-700/50">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Repository</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">PR</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Score</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Time</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-slate-300">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentReviews.map((review) => (
                  <tr key={review.id} className="border-t border-slate-700 hover:bg-slate-700/30 transition">
                    <td className="px-6 py-4 text-sm text-white font-medium flex items-center gap-2">
                      <GitBranch className="w-4 h-4 text-blue-400" />
                      {review.repo}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">{review.pr}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`font-bold ${review.score >= 9 ? 'text-emerald-400' : review.score >= 8 ? 'text-blue-400' : 'text-yellow-400'}`}>
                        {review.score}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        review.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-blue-400'
                      }`}>
                        {review.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">{review.time}</td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-blue-400 hover:text-blue-300 text-sm font-medium transition">View →</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition flex items-center justify-center gap-2">
            <Code2 className="w-5 h-5" />
            Start New Review
          </button>
          <button className="bg-slate-700 hover:bg-slate-600 text-white font-medium py-3 px-4 rounded-lg transition flex items-center justify-center gap-2">
            <GitBranch className="w-5 h-5" />
            Connect Repository
          </button>
          <button className="bg-slate-700 hover:bg-slate-600 text-white font-medium py-3 px-4 rounded-lg transition flex items-center justify-center gap-2">
            <TrendingUp className="w-5 h-5" />
            View Analytics
          </button>
        </div>
      </div>
    </div>
  );
}
