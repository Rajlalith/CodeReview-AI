'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { TrendingUp, TrendingDown, AlertCircle, CheckCircle, Clock, Code2 } from 'lucide-react';

interface Analytics {
  totalReviews: number;
  averageScore: number;
  totalIssuesFound: number;
  securityIssues: number;
  performanceIssues: number;
  codeQualityIssues: number;
  bestPracticeIssues: number;
  reviewsThisMonth: number;
  reviewsLastMonth: number;
  averageReviewTime: number;
  completionRate: number;
}

interface ChartData {
  date: string;
  reviews: number;
  issues: number;
  score: number;
}

interface IssueTrend {
  name: string;
  count: number;
  color: string;
  percentage: number;
}

export default function AnalyticsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [issueTrends, setIssueTrends] = useState<IssueTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (status === 'authenticated') {
      fetchAnalytics();
    }
  }, [status, timeRange, router]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      
      const res = await fetch(`${apiUrl}/api/analytics?range=${timeRange}`, {
        headers: {
          'Authorization': `Bearer ${session?.accessToken || ''}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setAnalytics(data.summary);
        setChartData(data.chartData);
        setIssueTrends(data.issueTrends);
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const scoreChange = analytics ? analytics.averageScore >= 8.0 ? '+5%' : '-3%' : '0%';
  const issueChange = analytics ? analytics.totalIssuesFound > 100 ? '+12%' : '-8%' : '0%';
  const monthChange = analytics ? ((analytics.reviewsThisMonth - analytics.reviewsLastMonth) / analytics.reviewsLastMonth * 100).toFixed(0) : '0';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="bg-slate-900 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
              <Code2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">CodeReview AI</span>
          </div>
          <a href="/dashboard" className="text-slate-400 hover:text-white transition">Back to Dashboard</a>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Analytics & Insights</h1>
          <p className="text-slate-400">Deep dive into your code review metrics</p>
        </div>

        {/* Time Range Selector */}
        <div className="flex gap-2 mb-8">
          {(['week', 'month', 'year'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg font-medium transition capitalize ${
                timeRange === range
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              Last {range}
            </button>
          ))}
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Reviews */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Total Reviews</p>
                <p className="text-3xl font-bold text-white mt-2">{analytics?.totalReviews || 0}</p>
                <p className="text-emerald-400 text-xs mt-3 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> {monthChange}% vs last month
                </p>
              </div>
              <Code2 className="w-6 h-6 text-blue-400" />
            </div>
          </div>

          {/* Average Score */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Average Score</p>
                <p className="text-3xl font-bold text-white mt-2">{analytics?.averageScore.toFixed(1) || 0}/10</p>
                <p className={`${analytics?.averageScore! >= 8 ? 'text-emerald-400' : 'text-yellow-400'} text-xs mt-3 flex items-center gap-1`}>
                  {analytics?.averageScore! >= 8 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />} {scoreChange}
                </p>
              </div>
              <CheckCircle className="w-6 h-6 text-emerald-400" />
            </div>
          </div>

          {/* Total Issues */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Issues Found</p>
                <p className="text-3xl font-bold text-white mt-2">{analytics?.totalIssuesFound || 0}</p>
                <p className="text-red-400 text-xs mt-3 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {issueChange}
                </p>
              </div>
              <AlertCircle className="w-6 h-6 text-red-400" />
            </div>
          </div>

          {/* Completion Rate */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Completion Rate</p>
                <p className="text-3xl font-bold text-white mt-2">{analytics?.completionRate.toFixed(0) || 0}%</p>
                <p className="text-blue-400 text-xs mt-3 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {analytics?.averageReviewTime || 0}m avg
                </p>
              </div>
              <Clock className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Review Trend Chart */}
          <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-xl p-6">
            <h2 className="text-lg font-bold text-white mb-6">Review Trends</h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorReviews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
                <Area type="monotone" dataKey="reviews" stroke="#3b82f6" fillOpacity={1} fill="url(#colorReviews)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Issue Distribution */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <h2 className="text-lg font-bold text-white mb-6">Issue Types</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={issueTrends}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {issueTrends.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Issue Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Security Issues</p>
                <p className="text-2xl font-bold text-red-400 mt-2">{analytics?.securityIssues || 0}</p>
              </div>
              <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-red-400" />
              </div>
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Performance Issues</p>
                <p className="text-2xl font-bold text-yellow-400 mt-2">{analytics?.performanceIssues || 0}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-yellow-400" />
              </div>
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Code Quality Issues</p>
                <p className="text-2xl font-bold text-blue-400 mt-2">{analytics?.codeQualityIssues || 0}</p>
              </div>
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <Code2 className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Best Practices</p>
                <p className="text-2xl font-bold text-emerald-400 mt-2">{analytics?.bestPracticeIssues || 0}</p>
              </div>
              <div className="w-12 h-12 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-emerald-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
