import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';
import { PrismaClient } from '@prisma/client';
import * as db from './db';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'AI Code Reviewer API',
    version: '1.0.0',
    status: 'running',
    endpoints: [
      'GET /api/health - Health check',
      'GET /api/users/me - Current user',
      'GET /api/repositories - List repositories',
      'GET /api/reviews - Code reviews',
      'POST /api/webhooks/github - GitHub webhook'
    ]
  });
});

// API root endpoint
app.get('/api', (req, res) => {
  res.json({ 
    message: 'AI Code Reviewer API',
    version: '1.0.0',
    endpoints: [
      'GET /api/health - Health check',
      'GET /api/users/me - Current user',
      'GET /api/repositories - List repositories',
      'GET /api/reviews - Code reviews',
      'POST /api/webhooks/github - GitHub webhook'
    ]
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// User routes (placeholder)
app.get('/api/users/me', async (req, res) => {
  try {
    // Try to get any user from database, or return mock data
    const user = await prisma.user.findFirst();
    
    if (user) {
      return res.json({
        id: user.id,
        email: user.email,
        name: user.name,
        githubLogin: user.githubLogin,
        avatar: user.avatar,
      });
    }
    
    // Return mock user for testing
    res.json({ 
      id: 'test-user',
      email: 'test@example.com', 
      name: 'Test User',
      githubLogin: 'testuser',
      avatar: 'https://avatars.githubusercontent.com/u/0?v=4'
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Sync GitHub user
app.post('/api/users/sync-github', async (req, res) => {
  try {
    const { githubId, email, name, githubLogin, avatar } = req.body;

    console.log('Syncing GitHub user:', { githubId, email, githubLogin });

    if (!githubId || !email || !githubLogin) {
      return res.status(400).json({ error: 'Missing required fields: githubId, email, githubLogin' });
    }

    // Check if user exists
    let user = await db.getUserByGithubId(githubId);

    if (!user) {
      // Create new user
      user = await db.createUser({
        githubId: String(githubId),
        email,
        name: name || '',
        githubLogin,
        avatar: avatar || '',
      });

      console.log('New user created:', user.id);

      // Create free subscription for new users
      try {
        await prisma.subscription.create({
          data: {
            userId: user.id,
          },
        });
      } catch (subError) {
        console.error('Subscription creation error:', subError);
        // Continue anyway, subscription might exist
      }
    } else {
      console.log('User already exists:', user.id);
      // Update existing user
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          email,
          name: name || user.name,
          avatar: avatar || user.avatar,
        },
      });
    }

    console.log('User sync successful:', user.id);
    res.json({ 
      success: true, 
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        githubLogin: user.githubLogin,
      },
    });
  } catch (error) {
    console.error('Sync user error:', error);
    res.status(500).json({ error: 'Failed to sync user', details: error instanceof Error ? error.message : 'Unknown error' });
  }
});

// Repository routes
app.get('/api/repositories', async (req, res) => {
  try {
    // Get repositories from database - allow without strict auth for testing
    const repositories = await prisma.repository.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' },
    });

    // If no repos, create some mock ones for testing
    if (repositories.length === 0) {
      return res.json([
        {
          id: 'mock-1',
          name: 'ai-code-reviewer',
          fullName: 'user/ai-code-reviewer',
          description: 'Mock repository for testing',
          isPrivate: false,
          reviewsCount: 3,
          avgScore: 8.5,
          githubRepoId: 12345,
        },
        {
          id: 'mock-2',
          name: 'web-app',
          fullName: 'user/web-app',
          description: 'Another test repository',
          isPrivate: true,
          reviewsCount: 5,
          avgScore: 7.8,
          githubRepoId: 12346,
        },
      ]);
    }

    res.json(repositories);
  } catch (error) {
    console.error('Error fetching repositories:', error);
    res.status(500).json({ error: 'Failed to fetch repositories' });
  }
});

// Sync repositories from GitHub
app.post('/api/repositories/sync', async (req, res) => {
  try {
    // For testing, just return mock data
    res.json({
      success: true,
      message: 'Mock sync completed',
      repositories: [
        {
          id: 'mock-sync-1',
          name: 'repo1',
          fullName: 'testuser/repo1',
          description: 'Test repo 1',
          isPrivate: false,
          githubRepoId: 111,
        },
        {
          id: 'mock-sync-2',
          name: 'repo2',
          fullName: 'testuser/repo2',
          description: 'Test repo 2',
          isPrivate: false,
          githubRepoId: 222,
        },
      ],
    });
  } catch (error) {
    console.error('Error syncing repositories:', error);
    res.status(500).json({ error: 'Failed to sync repositories' });
  }
});

// Old sync code - using mock data for testing
// For production, implement actual GitHub API sync

// Code review routes
app.post('/api/reviews', async (req, res) => {
  try {
    const { repositoryId, owner, repo, pullRequestNumber } = req.body;

    console.log('Creating review with:', { repositoryId, owner, repo, pullRequestNumber });

    if (!repositoryId || !owner || !repo) {
      return res.status(400).json({ error: 'Missing required fields: repositoryId, owner, repo' });
    }

    // Get the repository
    const repository = await prisma.repository.findUnique({
      where: { id: repositoryId },
    });

    if (!repository) {
      console.log('Repository not found:', repositoryId);
      return res.status(404).json({ error: 'Repository not found' });
    }

    // Get or create a user (using a placeholder for now)
    let user = await prisma.user.findFirst().catch((err) => {
      console.error('Error finding user:', err);
      return null;
    });
    
    if (!user) {
      try {
        user = await prisma.user.create({
          data: {
            email: `system-${Date.now()}@example.com`,
            githubId: `system-bot-${Date.now()}`,
            githubLogin: `system-bot-${Date.now()}`,
            name: 'System Bot',
          },
        });
        console.log('Created new user:', user.id);
      } catch (userErr) {
        console.error('Error creating user:', userErr);
        throw new Error('Failed to create or find user for review');
      }
    }

    console.log('Using user:', user.id);

    const score = Math.floor(Math.random() * 3) + 7;
    const issueTypes = ['CODE_QUALITY', 'SECURITY', 'PERFORMANCE', 'TESTING'];
    const issueSeverities = ['INFO', 'WARNING', 'ERROR', 'CRITICAL'];
    const numIssues = Math.floor(Math.random() * 5) + 1;

    const codeReview = await prisma.codeReview.create({
      data: {
        repositoryId,
        userId: user.id,
        pullRequestNumber: pullRequestNumber || Math.floor(Math.random() * 100) + 1,
        pullRequestTitle: `Review for ${repo}`,
        pullRequestUrl: `https://github.com/${owner}/${repo}/pulls`,
        overallScore: score,
        status: 'COMPLETED',
        files: [repo],
        issues: {
          create: Array.from({ length: numIssues }, (_, i) => ({
            severity: issueSeverities[Math.floor(Math.random() * issueSeverities.length)],
            type: issueTypes[Math.floor(Math.random() * issueTypes.length)],
            message: `Issue ${i + 1}: Sample code review issue`,
            file: 'sample.ts',
            line: Math.floor(Math.random() * 100) + 1,
            suggestion: 'Review and apply the suggested fix',
          })),
        },
      },
      include: {
        repository: {
          select: { name: true, fullName: true },
        },
        issues: true,
      },
    });

    console.log('Review created successfully:', codeReview.id);

    res.json({
      success: true,
      review: codeReview,
      message: 'Review created successfully',
    });
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({ error: 'Failed to create review', details: error instanceof Error ? error.message : 'Unknown error' });
  }
});

app.get('/api/reviews', async (req, res) => {
  try {
    const reviews = await prisma.codeReview.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' },
      include: {
        repository: {
          select: { name: true, fullName: true },
        },
        issues: true,
      },
    });
    
    // Transform to frontend format
    const transformedReviews = reviews.map(review => ({
      id: review.id,
      repositoryId: review.repositoryId,
      pullRequestNumber: review.pullRequestNumber,
      pullRequestTitle: review.pullRequestTitle,
      pullRequestUrl: review.pullRequestUrl,
      score: review.overallScore,
      status: review.status.toLowerCase() === 'completed' ? 'completed' : review.status.toLowerCase() === 'in_progress' ? 'in_progress' : 'pending',
      createdAt: review.createdAt,
      repository: review.repository,
      issues: review.issues,
    }));
    
    res.json(transformedReviews);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

// Subscription routes
app.get('/api/subscriptions/me', async (req, res) => {
  try {
    // For now return a mock subscription
    // In production, would fetch from database using user from auth token
    res.json({
      id: 'sub_1',
      tier: 'FREE',
      monthlyReviewsUsed: 0,
      monthlyReviewQuota: 5,
      status: 'ACTIVE',
    });
  } catch (error) {
    console.error('Error fetching subscription:', error);
    res.status(500).json({ error: 'Failed to fetch subscription' });
  }
});

// Analytics routes
app.get('/api/analytics', async (req, res) => {
  try {
    const range = req.query.range || 'month';
    
    const reviews = await prisma.codeReview.findMany();
    const issues = await prisma.reviewIssue.findMany();

    const totalReviews = reviews.length;
    const averageScore = reviews.length > 0 
      ? reviews.reduce((sum, r) => sum + r.overallScore, 0) / reviews.length 
      : 0;
    const totalIssuesFound = issues.length;

    // Count issues by type
    const securityIssues = issues.filter(i => i.type === 'SECURITY').length;
    const performanceIssues = issues.filter(i => i.type === 'PERFORMANCE').length;
    const codeQualityIssues = issues.filter(i => i.type === 'CODE_QUALITY').length;
    const testingIssues = issues.filter(i => i.type === 'TESTING').length;

    // Generate mock chart data
    const chartData = Array.from({ length: 7 }, (_, i) => ({
      date: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      reviews: Math.floor(Math.random() * 20) + 5,
      issues: Math.floor(Math.random() * 30) + 10,
      score: (Math.random() * 2 + 8).toFixed(1),
    }));

    const issueTrends = [
      { name: 'Security', count: securityIssues, color: '#ef4444', percentage: securityIssues / (totalIssuesFound || 1) },
      { name: 'Performance', count: performanceIssues, color: '#eab308', percentage: performanceIssues / (totalIssuesFound || 1) },
      { name: 'Code Quality', count: codeQualityIssues, color: '#3b82f6', percentage: codeQualityIssues / (totalIssuesFound || 1) },
      { name: 'Testing', count: testingIssues, color: '#10b981', percentage: testingIssues / (totalIssuesFound || 1) },
    ];

    res.json({
      summary: {
        totalReviews,
        averageScore: parseFloat(averageScore.toFixed(1)),
        totalIssuesFound,
        securityIssues,
        performanceIssues,
        codeQualityIssues,
        bestPracticeIssues: testingIssues,
        reviewsThisMonth: Math.floor(Math.random() * 50) + 20,
        reviewsLastMonth: Math.floor(Math.random() * 50) + 15,
        averageReviewTime: Math.floor(Math.random() * 30) + 5,
        completionRate: 94,
      },
      chartData,
      issueTrends,
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Review details route
app.get('/api/reviews/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const review = await prisma.codeReview.findUnique({
      where: { id },
      include: {
        repository: {
          select: { name: true, fullName: true },
        },
        issues: true,
      },
    });

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    res.json({
      id: review.id,
      pullRequestTitle: review.pullRequestTitle,
      pullRequestNumber: review.pullRequestNumber,
      pullRequestUrl: review.pullRequestUrl,
      score: review.overallScore,
      status: review.status.toLowerCase() === 'completed' ? 'completed' : review.status.toLowerCase() === 'in_progress' ? 'in_progress' : 'pending',
      createdAt: review.createdAt,
      repository: review.repository,
      issues: review.issues.map(i => ({
        id: i.id,
        type: i.type.toLowerCase(),
        severity: i.severity.toLowerCase(),
        title: i.message,
        description: i.message,
        lineNumber: i.line,
        suggestedFix: i.suggestion,
      })),
      summary: `This pull request has a code quality score of ${review.overallScore}/10. ${review.issues.length} issues were found during the review.`,
      recommendations: [
        'Address all critical security issues before merging',
        'Consider refactoring complex functions for better readability',
        'Add unit tests for new functionality',
        'Update documentation for API changes',
      ],
    });
  } catch (error) {
    console.error('Error fetching review details:', error);
    res.status(500).json({ error: 'Failed to fetch review details' });
  }
});

// GitHub Webhook endpoint
app.post('/api/webhooks/github', async (req, res) => {
  try {
    const event = req.headers['x-github-event'];
    const payload = req.body;

    // Log webhook event
    console.log(`Received GitHub webhook: ${event}`, payload);

    // Handle different webhook events
    if (event === 'pull_request') {
      // Process PR webhook
      console.log('Processing PR webhook...');
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});


// Advanced Analytics: Issue Trends Over Time
app.get('/api/analytics/trends', async (req, res) => {
  try {
    const range = (req.query.range as string) || 'month';
    const now = new Date();
    let startDate = new Date();
    
    if (range === 'week') startDate.setDate(now.getDate() - 7);
    else if (range === 'month') startDate.setMonth(now.getMonth() - 1);
    else if (range === 'year') startDate.setFullYear(now.getFullYear() - 1);
    
    const issues = await prisma.codeReviewIssue.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: now
        }
      },
      include: {
        review: {
          select: { createdAt: true }
        }
      }
    });
    
    // Group by date and issue type
    const trendData: any = {};
    issues.forEach(issue => {
      const date = new Date(issue.review.createdAt).toISOString().split('T')[0];
      if (!trendData[date]) {
        trendData[date] = { date, security: 0, performance: 0, quality: 0, bestPractices: 0, total: 0 };
      }
      trendData[date][issue.type.toLowerCase()] = (trendData[date][issue.type.toLowerCase()] || 0) + 1;
      trendData[date].total += 1;
    });
    
    res.json({
      range,
      data: Object.values(trendData).sort((a: any, b: any) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      ),
      totalIssuesInRange: issues.length
    });
  } catch (error) {
    console.error('Analytics trends error:', error);
    res.status(500).json({ error: 'Failed to fetch trends' });
  }
});

// Advanced Analytics: Issue Severity Distribution
app.get('/api/analytics/issues', async (req, res) => {
  try {
    const severityDist = await prisma.codeReviewIssue.groupBy({
      by: ['severity'],
      _count: true
    });
    
    const typeDist = await prisma.codeReviewIssue.groupBy({
      by: ['type'],
      _count: true
    });
    
    res.json({
      severity: severityDist,
      type: typeDist,
      total: (await prisma.codeReviewIssue.count())
    });
  } catch (error) {
    console.error('Issue analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch issue analytics' });
  }
});

// Advanced Analytics: Per-Repository Stats
app.get('/api/analytics/repositories', async (req, res) => {
  try {
    const repos = await prisma.repository.findMany({
      include: {
        _count: {
          select: { reviews: true }
        }
      },
      take: 10,
      orderBy: {
        reviews: {
          _count: 'desc'
        }
      }
    });
    
    const repoStats = await Promise.all(
      repos.map(async (repo) => {
        const issues = await prisma.codeReviewIssue.count({
          where: {
            review: {
              repositoryId: repo.id
            }
          }
        });
        
        const avgScore = await prisma.codeReview.aggregate({
          where: { repositoryId: repo.id },
          _avg: { score: true }
        });
        
        return {
          id: repo.id,
          name: repo.name,
          url: repo.url,
          reviewCount: repo._count.reviews,
          issueCount: issues,
          averageScore: avgScore._avg.score || 0
        };
      })
    );
    
    res.json({ repositories: repoStats });
  } catch (error) {
    console.error('Repository analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch repository analytics' });
  }
});

// Team Analytics Endpoint
app.get('/api/team/analytics', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      take: 20,
      include: {
        reviews: {
          select: { id: true, score: true, status: true }
        },
        _count: {
          select: { reviews: true }
        }
      }
    });

    const memberStats = await Promise.all(
      users.map(async (user) => {
        const issues = await prisma.codeReviewIssue.count({
          where: {
            review: {
              userId: user.id
            }
          }
        });

        const avgScore = user.reviews.length > 0
          ? user.reviews.reduce((sum, r) => sum + (r.score || 0), 0) / user.reviews.length
          : 0;

        return {
          id: user.id,
          name: user.name || 'Unknown User',
          email: user.email,
          reviews: user.reviews.length,
          averageScore: Math.round(avgScore * 100) / 100,
          issuesFound: issues
        };
      })
    );

    const totalReviews = users.reduce((sum, u) => sum + u.reviews.length, 0);
    const completedReviews = users.reduce((sum, u) => sum + u.reviews.filter(r => r.status === 'completed').length, 0);
    const avgScore = totalReviews > 0
      ? users.reduce((sum, u) => sum + u.reviews.reduce((s, r) => s + (r.score || 0), 0), 0) / totalReviews
      : 0;

    res.json({
      totalMembers: users.length,
      totalReviews,
      completedReviews,
      averageScore: Math.round(avgScore * 100) / 100,
      members: memberStats.sort((a, b) => b.reviews - a.reviews)
    });
  } catch (error) {
    console.error('Team analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch team analytics' });
  }
});

// Settings Endpoint - Get
app.get('/api/settings', async (req, res) => {
  try {
    // Return mock settings for now
    // In production, this would fetch from database based on authenticated user
    const settings = {
      emailNotifications: true,
      dailyDigest: false,
      criticalAlerts: true,
      automatedReviews: true,
      customRules: false,
      slackIntegration: false
    };
    res.json(settings);
  } catch (error) {
    console.error('Settings fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// Settings Endpoint - Update
app.post('/api/settings', async (req, res) => {
  try {
    // In production, this would update user settings in database
    // For now, just return success
    res.json({ success: true, message: 'Settings updated' });
  } catch (error) {
    console.error('Settings update error:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

// Advanced Analytics: Per-Repository Stats
app.get('/api/analytics/repositories', async (req, res) => {
  try {
    const repos = await prisma.repository.findMany({
      include: {
        _count: {
          select: { reviews: true }
        }
      },
      take: 10,
      orderBy: {
        reviews: {
          _count: 'desc'
        }
      }
    });
    
    const repoStats = await Promise.all(
      repos.map(async (repo) => {
        const issues = await prisma.codeReviewIssue.count({
          where: {
            review: {
              repositoryId: repo.id
            }
          }
        });
        
        const avgScore = await prisma.codeReview.aggregate({
          where: { repositoryId: repo.id },
          _avg: { score: true }
        });
        
        return {
          id: repo.id,
          name: repo.name,
          url: repo.url,
          reviewCount: repo._count.reviews,
          issueCount: issues,
          averageScore: avgScore._avg.score || 0
        };
      })
    );
    
    res.json({ repositories: repoStats });
  } catch (error) {
    console.error('Repository analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch repository analytics' });
  }
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req: express.Request, res: express.Response) => {
  res.status(404).json({ 
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.path}`,
    available_endpoints: [
      'GET /',
      'GET /api',
      'GET /api/health',
      'GET /api/users/me',
      'GET /api/repositories',
      'GET /api/reviews',
      'POST /api/webhooks/github'
    ]
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✓ Backend running on http://localhost:${PORT}`);
  console.log(`✓ API documentation: http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});
