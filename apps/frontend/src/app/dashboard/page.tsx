'use client';

import { useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Code2, GitBranch, AlertCircle, TrendingUp, Settings, Bell, LogOut, Plus, ExternalLink, CheckCircle, Clock, XCircle, Github, Users } from 'lucide-react';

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
  status: string;
}

interface Repository {
  id: string;
  name: string;
  fullName: string;
  description: string;
  isPrivate: boolean;
  reviewsCount: number;
  avgScore: number;
  githubRepoId: number;
}

interface CodeReview {
  id: string;
  repositoryId: string;
  pullRequestNumber: number;
  pullRequestTitle: string;
  pullRequestUrl: string;
  score: number;
  status: string;
  createdAt: string;
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [user, setUser] = useState<User | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [reviews, setReviews] = useState<CodeReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'repositories' | 'reviews' | 'settings'>('overview');
  const [connectingRepo, setConnectingRepo] = useState(false);
  const [creatingReview, setCreatingReview] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (status === 'authenticated' && session) {
      fetchUserData();
    }
  }, [status, session, router]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      
      // Fetch user data
      const userRes = await fetch(`${apiUrl}/api/users/me`, {
        headers: {
          'Authorization': `Bearer ${session?.accessToken || ''}`,
        },
      });
      if (userRes.ok) {
        setUser(await userRes.json());
      }

      // Fetch subscription
      const subRes = await fetch(`${apiUrl}/api/subscriptions/me`, {
        headers: {
          'Authorization': `Bearer ${session?.accessToken || ''}`,
        },
      });
      if (subRes.ok) {
        setSubscription(await subRes.json());
      }

      // Fetch repositories
      const reposRes = await fetch(`${apiUrl}/api/repositories`, {
        headers: {
          'Authorization': `Bearer ${session?.accessToken || ''}`,
        },
      });
      if (reposRes.ok) {
        setRepositories(await reposRes.json());
      }

      // Fetch reviews
      const reviewsRes = await fetch(`${apiUrl}/api/reviews`, {
        headers: {
          'Authorization': `Bearer ${session?.accessToken || ''}`,
        },
      });
      if (reviewsRes.ok) {
        setReviews(await reviewsRes.json());
      }

      setError(null);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleConnectRepository = async () => {
    setConnectingRepo(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      
      // Sync repositories from GitHub
      const syncRes = await fetch(`${apiUrl}/api/repositories/sync`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session?.accessToken || ''}`,
        },
      });

      if (syncRes.ok) {
        const data = await syncRes.json();
        console.log('Sync result:', data);
        
        // Refresh repositories list
        const reposRes = await fetch(`${apiUrl}/api/repositories`, {
          headers: {
            'Authorization': `Bearer ${session?.accessToken || ''}`,
          },
        });
        
        if (reposRes.ok) {
          const repos = await reposRes.json();
          setRepositories(repos);
          console.log('Refreshed repositories:', repos);
        }
      } else {
        const error = await syncRes.json();
        console.error('Sync error:', error);
        setError(`Failed to sync repositories: ${error.error}`);
      }
    } catch (err) {
      console.error('Error connecting repository:', err);
      setError('Failed to sync repositories. Please try again.');
    } finally {
      setConnectingRepo(false);
    }
  };

  const handleSignOut = async () => {
    await signOut({ redirect: true, callbackUrl: '/auth/signin' });
  };

  const handleCreateReview = async () => {
    if (repositories.length === 0) {
      setError('⚠️ Please connect a repository first using "Connect Repository" button in the Repositories tab');
      return;
    }

    setCreatingReview(true);
    setError(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      
      const repo = repositories[0];
      console.log('Creating review for repository:', repo);
      
      // Create review for the first repository
      const response = await fetch(`${apiUrl}/api/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          repositoryId: repo.id,
          owner: repo.fullName.split('/')[0],
          repo: repo.name,
        }),
      });

      const data = await response.json();
      console.log('Create review response:', data);

      if (!response.ok) {
        throw new Error(data.error || data.details || 'Failed to create review');
      }

      // Refresh reviews
      const reviewsRes = await fetch(`${apiUrl}/api/reviews`);
      
      if (reviewsRes.ok) {
        setReviews(await reviewsRes.json());
      }

      // Navigate to analytics
      router.push('/analytics');
    } catch (err) {
      console.error('Error creating review:', err);
      setError(`❌ ${err instanceof Error ? err.message : 'Failed to create review'}`);
    } finally {
      setCreatingReview(false);
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'ENTERPRISE': return 'from-purple-500 to-pink-500';
      case 'TEAM': return 'from-blue-500 to-cyan-500';
      case 'PRO': return 'from-green-500 to-emerald-500';
      default: return 'from-slate-500 to-slate-600';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 9) return 'text-emerald-400';
    if (score >= 8) return 'text-blue-400';
    if (score >= 7) return 'text-yellow-400';
    return 'text-red-400';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return null; // Will be redirected by useEffect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation Bar */}
      <nav className="bg-slate-900 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
              <Code2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">CodeReview AI</span>
          </div>

          <div className="flex items-center gap-6 max-md:gap-2">
            <a href="/analytics" className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition text-sm">
              <TrendingUp className="w-4 h-4" />
              Analytics
            </a>
            <a href="/team" className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition text-sm">
              <Users className="w-4 h-4" />
              Team
            </a>
            <a href="/settings" className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition text-sm">
              <Settings className="w-4 h-4" />
              Settings
            </a>
            <div className="flex items-center gap-2">
              {user && (
                <div className="max-md:hidden text-right">
                  <p className="text-sm font-medium text-white">{user.name}</p>
                  <p className="text-xs text-slate-400">@{user.githubLogin}</p>
                </div>
              )}
              <button onClick={handleSignOut} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Welcome back! 👋</h1>
          <p className="text-slate-400">Manage your code reviews and repositories</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-500/20 border border-red-500/50 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Create Review Button */}
        <div className="mb-8 flex flex-col md:flex-row gap-4">
          <button
            onClick={handleCreateReview}
            disabled={creatingReview || repositories.length === 0}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 transition shadow-lg"
          >
            <Plus className="w-5 h-5" />
            {creatingReview ? 'Creating Review...' : 'Create Review & View Analytics'}
          </button>
          <a href="/analytics" className="bg-slate-700 hover:bg-slate-600 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 transition text-center">
            <TrendingUp className="w-5 h-5" />
            View Analytics
          </a>
        </div>

        {/* Subscription Status */}
        {subscription && (
          <div className={`bg-gradient-to-r ${getTierColor(subscription.tier)} rounded-xl p-6 mb-8 text-white shadow-lg`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Current Plan</p>
                <p className="text-2xl font-bold capitalize">{subscription.tier.toLowerCase()} Plan</p>
                <p className="text-sm opacity-75 mt-1">
                  {subscription.monthlyReviewsUsed} of {subscription.monthlyReviewQuota} reviews used this month
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">{subscription.monthlyReviewQuota - subscription.monthlyReviewsUsed}</div>
                <p className="text-sm opacity-75">remaining reviews</p>
              </div>
            </div>
            <div className="mt-4 bg-white/20 rounded-full h-2">
              <div 
                className="bg-white h-2 rounded-full transition-all"
                style={{ width: `${(subscription.monthlyReviewsUsed / subscription.monthlyReviewQuota) * 100}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 border-b border-slate-700">
          {(['overview', 'repositories', 'reviews', 'settings'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 font-medium transition capitalize ${
                activeTab === tab
                  ? 'text-blue-400 border-b-2 border-blue-400'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Connected Repos</p>
                    <p className="text-3xl font-bold text-white mt-2">{repositories.length}</p>
                  </div>
                  <GitBranch className="w-6 h-6 text-blue-400" />
                </div>
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Total Reviews</p>
                    <p className="text-3xl font-bold text-white mt-2">{reviews.length}</p>
                  </div>
                  <Code2 className="w-6 h-6 text-emerald-400" />
                </div>
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Avg Score</p>
                    <p className="text-3xl font-bold text-white mt-2">
                      {reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.score, 0) / reviews.length).toFixed(1) : 'N/A'}
                    </p>
                  </div>
                  <TrendingUp className="w-6 h-6 text-yellow-400" />
                </div>
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Monthly Usage</p>
                    <p className="text-3xl font-bold text-white mt-2">{subscription?.monthlyReviewsUsed || 0}/{subscription?.monthlyReviewQuota || 5}</p>
                  </div>
                  <Bell className="w-6 h-6 text-pink-400" />
                </div>
              </div>
            </div>

            {/* Recent Reviews */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-700">
                <h2 className="text-lg font-bold text-white">Recent Reviews</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-700/50">
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">PR Title</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Score</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Status</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Date</th>
                      <th className="px-6 py-3 text-right text-sm font-semibold text-slate-300">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviews.slice(0, 5).map((review) => (
                      <tr key={review.id} className="border-t border-slate-700 hover:bg-slate-700/30 transition">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Code2 className="w-4 h-4 text-slate-400" />
                            <span className="text-sm text-white font-medium truncate">{review.pullRequestTitle || `PR #${review.pullRequestNumber}`}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-sm font-bold ${getScoreColor(review.score)}`}>{review.score.toFixed(1)}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${
                            review.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
                            review.status === 'in_progress' ? 'bg-blue-500/20 text-blue-400' :
                            'bg-slate-500/20 text-slate-400'
                          }`}>
                            {review.status === 'completed' && <CheckCircle className="w-3 h-3" />}
                            {review.status === 'in_progress' && <Clock className="w-3 h-3" />}
                            <span className="capitalize">{review.status.replace('_', ' ')}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-400">{formatDate(review.createdAt)}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center gap-2 justify-end">
                            <a href={`/review?id=${review.id}`} className="text-purple-400 hover:text-purple-300 text-sm font-medium hover:underline">
                              View Details
                            </a>
                            <a href={review.pullRequestUrl} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 text-sm">
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Repositories Tab */}
        {activeTab === 'repositories' && (
          <div className="space-y-6">
            <button
              onClick={handleConnectRepository}
              disabled={connectingRepo}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition"
            >
              <Plus className="w-5 h-5" />
              {connectingRepo ? 'Connecting...' : 'Connect Repository'}
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {repositories.map((repo) => (
                <div key={repo.id} className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Github className="w-6 h-6 text-blue-400" />
                      <div>
                        <h3 className="text-lg font-bold text-white">{repo.name}</h3>
                        <p className="text-xs text-slate-400">{repo.fullName}</p>
                      </div>
                    </div>
                    {repo.isPrivate && (
                      <span className="px-2 py-1 bg-slate-700 text-slate-300 text-xs rounded font-medium">Private</span>
                    )}
                  </div>
                  
                  {repo.description && (
                    <p className="text-sm text-slate-300 mb-4 line-clamp-2">{repo.description}</p>
                  )}

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-700">
                    <div>
                      <p className="text-xs text-slate-400">Reviews</p>
                      <p className="text-xl font-bold text-white">{repo.reviewsCount}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Avg Score</p>
                      <p className={`text-xl font-bold ${getScoreColor(repo.avgScore)}`}>{repo.avgScore.toFixed(1)}</p>
                    </div>
                  </div>

                  <a 
                    href={`https://github.com/${repo.fullName}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 w-full bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition"
                  >
                    <ExternalLink className="w-4 h-4" />
                    View on GitHub
                  </a>
                </div>
              ))}
            </div>

            {repositories.length === 0 && (
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-12 text-center">
                <GitBranch className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 mb-4">No repositories connected yet</p>
                <button
                  onClick={handleConnectRepository}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Connect Your First Repository
                </button>
              </div>
            )}
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <div className="space-y-6">
            {reviews.length > 0 ? (
              <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-700/50">
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">PR Title</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Score</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Status</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Date</th>
                        <th className="px-6 py-3 text-right text-sm font-semibold text-slate-300">View</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reviews.map((review) => (
                        <tr key={review.id} className="border-t border-slate-700 hover:bg-slate-700/30 transition">
                          <td className="px-6 py-4">
                            <span className="text-sm text-white font-medium">{review.pullRequestTitle || `PR #${review.pullRequestNumber}`}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`text-sm font-bold ${getScoreColor(review.score)}`}>{review.score.toFixed(1)}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                              review.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
                              review.status === 'in_progress' ? 'bg-blue-500/20 text-blue-400' :
                              'bg-slate-500/20 text-slate-400'
                            }`}>
                              {review.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-400">{formatDate(review.createdAt)}</td>
                          <td className="px-6 py-4 text-right">
                            <a href={review.pullRequestUrl} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300">
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-12 text-center">
                <Code2 className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400">No reviews yet</p>
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            {/* Account Settings */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h2 className="text-lg font-bold text-white mb-6">Account Settings</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Name</label>
                  <input type="text" value={user?.name || ''} disabled className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-2 rounded-lg disabled:opacity-50" />
                </div>

                <div>
                  <label className="block text-sm text-slate-400 mb-2">Email</label>
                  <input type="email" value={user?.email || ''} disabled className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-2 rounded-lg disabled:opacity-50" />
                </div>

                <div>
                  <label className="block text-sm text-slate-400 mb-2">GitHub Username</label>
                  <input type="text" value={user?.githubLogin || ''} disabled className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-2 rounded-lg disabled:opacity-50" />
                </div>
              </div>
            </div>

            {/* Subscription Info */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h2 className="text-lg font-bold text-white mb-6">Subscription</h2>
              
              {subscription && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Plan</span>
                    <span className="text-white font-bold capitalize">{subscription.tier.toLowerCase()}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Status</span>
                    <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-sm font-medium capitalize">{subscription.status.toLowerCase()}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Monthly Reviews</span>
                    <span className="text-white font-bold">{subscription.monthlyReviewsUsed}/{subscription.monthlyReviewQuota}</span>
                  </div>

                  <button className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition">
                    Manage Subscription
                  </button>
                </div>
              )}
            </div>

            {/* Danger Zone */}
            <div className="bg-slate-800 border border-red-700/50 rounded-xl p-6">
              <h2 className="text-lg font-bold text-red-400 mb-6">Danger Zone</h2>
              
              <button
                onClick={handleSignOut}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-medium transition flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
