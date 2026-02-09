/**
 * Activity Tracking and Analytics
 * Tracks user activity and generates insights
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface ActivityLog {
  userId: string;
  action: 'review_created' | 'review_completed' | 'repo_connected' | 'repo_disconnected' | 'plan_upgraded' | 'settings_updated';
  resourceId?: string;
  metadata?: Record<string, any>;
  timestamp: Date;
}

export interface UserStats {
  totalReviews: number;
  completedReviews: number;
  averageReviewScore: number;
  totalIssuesFound: number;
  connectedRepositories: number;
  currentPlan: string;
  joinDate: Date;
  lastActivityDate: Date;
}

export interface ActivityTrend {
  date: string;
  reviews: number;
  issues: number;
  avgScore: number;
}

/**
 * Get comprehensive user statistics
 */
export async function getUserStats(userId: string): Promise<UserStats> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      _count: {
        select: {
          repositories: true,
          reviews: true
        }
      },
      subscription: true,
      reviews: {
        select: { score: true, status: true, createdAt: true }
      }
    }
  });

  if (!user) {
    throw new Error('User not found');
  }

  const completedReviews = user.reviews.filter(r => r.status === 'completed').length;
  const avgScore = user.reviews.length > 0
    ? user.reviews.reduce((sum, r) => sum + (r.score || 0), 0) / user.reviews.length
    : 0;

  const issues = await prisma.codeReviewIssue.count({
    where: {
      review: {
        userId
      }
    }
  });

  const lastReview = user.reviews.length > 0
    ? new Date(Math.max(...user.reviews.map(r => new Date(r.createdAt).getTime())))
    : user.createdAt;

  return {
    totalReviews: user.reviews.length,
    completedReviews,
    averageReviewScore: Math.round(avgScore * 100) / 100,
    totalIssuesFound: issues,
    connectedRepositories: user._count.repositories,
    currentPlan: user.subscription?.tier || 'FREE',
    joinDate: user.createdAt,
    lastActivityDate: lastReview
  };
}

/**
 * Get activity trends for a user over time
 */
export async function getUserActivityTrends(userId: string, days: number = 30): Promise<ActivityTrend[]> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const reviews = await prisma.codeReview.findMany({
    where: {
      userId,
      createdAt: {
        gte: startDate
      }
    },
    include: {
      issues: {
        select: { id: true, severity: true }
      }
    },
    orderBy: { createdAt: 'asc' }
  });

  // Group by date
  const trendMap = new Map<string, { reviews: number; issues: number; scores: number[] }>();

  reviews.forEach(review => {
    const dateStr = review.createdAt.toISOString().split('T')[0];
    const existing = trendMap.get(dateStr) || { reviews: 0, issues: 0, scores: [] };
    
    existing.reviews += 1;
    existing.issues += review.issues.length;
    if (review.score) existing.scores.push(review.score);
    
    trendMap.set(dateStr, existing);
  });

  // Convert to array and sort
  const trends: ActivityTrend[] = Array.from(trendMap.entries()).map(([date, data]) => ({
    date,
    reviews: data.reviews,
    issues: data.issues,
    avgScore: data.scores.length > 0
      ? Math.round((data.scores.reduce((a, b) => a + b, 0) / data.scores.length) * 100) / 100
      : 0
  }));

  return trends.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

/**
 * Get team activity summary (for team accounts)
 */
export async function getTeamActivitySummary(teamId: string) {
  const teamMembers = await prisma.user.findMany({
    where: {
      // Assuming there's a team association - adjust based on your schema
      id: teamId // Placeholder
    },
    include: {
      reviews: {
        select: { id: true, score: true, status: true }
      }
    }
  });

  const totalReviews = teamMembers.reduce((sum, m) => sum + m.reviews.length, 0);
  const completedReviews = teamMembers.reduce((sum, m) => sum + m.reviews.filter(r => r.status === 'completed').length, 0);
  const avgScore = totalReviews > 0
    ? teamMembers.reduce((sum, m) => sum + m.reviews.reduce((s, r) => s + (r.score || 0), 0), 0) / totalReviews
    : 0;

  return {
    totalMembers: teamMembers.length,
    totalReviews,
    completedReviews,
    averageScore: Math.round(avgScore * 100) / 100,
    memberStats: teamMembers.map(m => ({
      id: m.id,
      name: m.name,
      email: m.email,
      reviews: m.reviews.length
    }))
  };
}

/**
 * Get repository activity summary
 */
export async function getRepositoryActivitySummary(repositoryId: string) {
  const repository = await prisma.repository.findUnique({
    where: { id: repositoryId },
    include: {
      reviews: {
        select: {
          id: true,
          score: true,
          status: true,
          createdAt: true,
          issues: {
            select: { severity: true, type: true }
          }
        }
      }
    }
  });

  if (!repository) {
    throw new Error('Repository not found');
  }

  const reviews = repository.reviews || [];
  const completedReviews = reviews.filter(r => r.status === 'completed').length;
  const avgScore = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + (r.score || 0), 0) / reviews.length
    : 0;

  const issues = reviews.flatMap(r => r.issues || []);
  
  const issueBySeverity = {
    critical: issues.filter(i => i.severity === 'critical').length,
    high: issues.filter(i => i.severity === 'high').length,
    medium: issues.filter(i => i.severity === 'medium').length,
    low: issues.filter(i => i.severity === 'low').length
  };

  const issueByType = {
    security: issues.filter(i => i.type === 'SECURITY').length,
    performance: issues.filter(i => i.type === 'PERFORMANCE').length,
    quality: issues.filter(i => i.type === 'CODE_QUALITY').length,
    best_practices: issues.filter(i => i.type === 'BEST_PRACTICES').length
  };

  // Calculate trend
  const lastReview = reviews.length > 0
    ? new Date(Math.max(...reviews.map(r => new Date(r.createdAt).getTime())))
    : null;

  return {
    repositoryName: repository.name,
    repositoryUrl: repository.url,
    totalReviews: reviews.length,
    completedReviews,
    averageScore: Math.round(avgScore * 100) / 100,
    totalIssuesFound: issues.length,
    issuesBySeverity: issueBySeverity,
    issuesByType: issueByType,
    lastReviewDate: lastReview
  };
}

/**
 * Get performance metrics for analytics dashboard
 */
export async function getPerformanceMetrics(userId: string) {
  const userStats = await getUserStats(userId);
  const trends = await getUserActivityTrends(userId, 30);

  // Calculate metrics
  const reviewsPerDay = userStats.totalReviews / 30; // Last 30 days average
  const issuesPerReview = userStats.totalIssuesFound / Math.max(1, userStats.totalReviews);
  const completionRate = (userStats.completedReviews / Math.max(1, userStats.totalReviews)) * 100;

  return {
    reviewsPerDay: Math.round(reviewsPerDay * 100) / 100,
    issuesPerReview: Math.round(issuesPerReview * 100) / 100,
    completionRate: Math.round(completionRate * 100) / 100,
    avgScoreLastMonth: trends.length > 0
      ? Math.round((trends.reduce((sum, t) => sum + t.avgScore, 0) / trends.length) * 100) / 100
      : 0,
    totalIssuesLastMonth: trends.reduce((sum, t) => sum + t.issues, 0),
    reviewsTrend: trends.length > 0 ? (trends[trends.length - 1].reviews > trends[0].reviews ? 'up' : 'down') : 'stable'
  };
}
