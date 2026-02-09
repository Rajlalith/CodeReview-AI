/**
 * Reporting Module
 * Generate comprehensive reports and export functionality
 */

export interface Report {
  title: string;
  generatedAt: Date;
  period: {
    startDate: Date;
    endDate: Date;
  };
  summary: {
    totalReviews: number;
    completedReviews: number;
    averageScore: number;
    totalIssuesFound: number;
    issuesBySeverity: {
      critical: number;
      high: number;
      medium: number;
      low: number;
    };
    issuesByType: {
      security: number;
      performance: number;
      quality: number;
      bestPractices: number;
    };
  };
  topRepositories: Array<{
    name: string;
    reviews: number;
    averageScore: number;
  }>;
  trends: Array<{
    date: string;
    reviews: number;
    issues: number;
  }>;
  recommendations: string[];
}

export interface ExportFormat {
  format: 'json' | 'csv' | 'pdf' | 'html';
  data: any;
}

/**
 * Generate comprehensive report
 */
export function generateReport(data: any): Report {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Filter data for the period
  const reviewsInPeriod = data.reviews.filter((r: any) => 
    new Date(r.createdAt) >= thirtyDaysAgo && new Date(r.createdAt) <= now
  );

  const issuesInPeriod = data.issues.filter((i: any) =>
    reviewsInPeriod.some((r: any) => r.id === i.reviewId)
  );

  const completedReviews = reviewsInPeriod.filter((r: any) => r.status === 'completed').length;
  const avgScore = reviewsInPeriod.length > 0
    ? reviewsInPeriod.reduce((sum: number, r: any) => sum + (r.score || 0), 0) / reviewsInPeriod.length
    : 0;

  const issuesBySeverity = {
    critical: issuesInPeriod.filter((i: any) => i.severity === 'critical').length,
    high: issuesInPeriod.filter((i: any) => i.severity === 'high').length,
    medium: issuesInPeriod.filter((i: any) => i.severity === 'medium').length,
    low: issuesInPeriod.filter((i: any) => i.severity === 'low').length
  };

  const issuesByType = {
    security: issuesInPeriod.filter((i: any) => i.type === 'security').length,
    performance: issuesInPeriod.filter((i: any) => i.type === 'performance').length,
    quality: issuesInPeriod.filter((i: any) => i.type === 'quality').length,
    bestPractices: issuesInPeriod.filter((i: any) => i.type === 'best_practices').length
  };

  const topRepos = generateTopRepositories(data.repositories, reviewsInPeriod);
  const trends = generateTrends(reviewsInPeriod, issuesInPeriod);
  const recommendations = generateRecommendations(issuesBySeverity, issuesByType, avgScore);

  return {
    title: '30-Day Code Review Report',
    generatedAt: now,
    period: {
      startDate: thirtyDaysAgo,
      endDate: now
    },
    summary: {
      totalReviews: reviewsInPeriod.length,
      completedReviews,
      averageScore: Math.round(avgScore * 100) / 100,
      totalIssuesFound: issuesInPeriod.length,
      issuesBySeverity,
      issuesByType
    },
    topRepositories: topRepos,
    trends,
    recommendations
  };
}

/**
 * Get top repositories by review count
 */
function generateTopRepositories(repos: any[], reviews: any[]): Array<{
  name: string;
  reviews: number;
  averageScore: number;
}> {
  const repoStats: Record<string, { name: string; reviews: number; scores: number[] }> = {};

  reviews.forEach(review => {
    const repo = repos.find((r: any) => r.id === review.repositoryId);
    if (!repo) return;

    if (!repoStats[repo.id]) {
      repoStats[repo.id] = { name: repo.name, reviews: 0, scores: [] };
    }
    repoStats[repo.id].reviews += 1;
    if (review.score) repoStats[repo.id].scores.push(review.score);
  });

  return Object.values(repoStats)
    .map(stat => ({
      name: stat.name,
      reviews: stat.reviews,
      averageScore: stat.scores.length > 0
        ? Math.round((stat.scores.reduce((a, b) => a + b, 0) / stat.scores.length) * 100) / 100
        : 0
    }))
    .sort((a, b) => b.reviews - a.reviews)
    .slice(0, 10);
}

/**
 * Generate trend data
 */
function generateTrends(reviews: any[], issues: any[]): Array<{
  date: string;
  reviews: number;
  issues: number;
}> {
  const trendMap = new Map<string, { reviews: number; issues: number }>();

  reviews.forEach(review => {
    const date = new Date(review.createdAt).toISOString().split('T')[0];
    const existing = trendMap.get(date) || { reviews: 0, issues: 0 };
    existing.reviews += 1;
    trendMap.set(date, existing);
  });

  issues.forEach(issue => {
    const date = new Date(issue.createdAt).toISOString().split('T')[0];
    const existing = trendMap.get(date) || { reviews: 0, issues: 0 };
    existing.issues += 1;
    trendMap.set(date, existing);
  });

  return Array.from(trendMap.entries())
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

/**
 * Generate actionable recommendations
 */
function generateRecommendations(
  severity: Record<string, number>,
  types: Record<string, number>,
  avgScore: number
): string[] {
  const recommendations: string[] = [];

  if (severity.critical > 0) {
    recommendations.push(
      `🚨 Address ${severity.critical} critical issue${severity.critical > 1 ? 's' : ''} immediately. These may cause security or functionality problems.`
    );
  }

  if (types.security > 0) {
    recommendations.push(
      `🔒 Security vulnerabilities detected. Focus on secure coding practices and implement security reviews.`
    );
  }

  if (types.performance > 0) {
    recommendations.push(
      `⚡ ${types.performance} performance issue${types.performance > 1 ? 's' : ''} found. Optimize algorithms and data structures.`
    );
  }

  if (avgScore < 70) {
    recommendations.push(
      `📚 Average review score is ${avgScore}/100. Consider implementing code quality standards and team training.`
    );
  } else if (avgScore < 85) {
    recommendations.push(
      `📈 Good progress! Aim to improve code quality to 85+ score. Focus on best practices and testing.`
    );
  }

  if (types.bestPractices > 0) {
    recommendations.push(
      `✨ Improve adherence to best practices. Establish coding standards and conduct regular code reviews.`
    );
  }

  if (recommendations.length === 0) {
    recommendations.push(
      `✅ Excellent work! Continue maintaining high code quality standards.`
    );
  }

  return recommendations;
}

/**
 * Export report to JSON
 */
export function exportToJSON(report: Report): string {
  return JSON.stringify(report, null, 2);
}

/**
 * Export report to CSV
 */
export function exportToCSV(report: Report): string {
  const lines: string[] = [];

  // Header
  lines.push(`Code Review Report - ${report.generatedAt.toISOString()}`);
  lines.push(`Period: ${report.period.startDate.toISOString()} to ${report.period.endDate.toISOString()}`);
  lines.push('');

  // Summary
  lines.push('SUMMARY');
  lines.push(`Total Reviews,${report.summary.totalReviews}`);
  lines.push(`Completed Reviews,${report.summary.completedReviews}`);
  lines.push(`Average Score,${report.summary.averageScore}`);
  lines.push(`Total Issues Found,${report.summary.totalIssuesFound}`);
  lines.push('');

  // Issues by Severity
  lines.push('ISSUES BY SEVERITY');
  Object.entries(report.summary.issuesBySeverity).forEach(([severity, count]) => {
    lines.push(`${severity},${count}`);
  });
  lines.push('');

  // Issues by Type
  lines.push('ISSUES BY TYPE');
  Object.entries(report.summary.issuesByType).forEach(([type, count]) => {
    lines.push(`${type},${count}`);
  });
  lines.push('');

  // Top Repositories
  lines.push('TOP REPOSITORIES');
  lines.push('Repository,Reviews,Average Score');
  report.topRepositories.forEach(repo => {
    lines.push(`${repo.name},${repo.reviews},${repo.averageScore}`);
  });

  return lines.join('\n');
}

/**
 * Export report to HTML
 */
export function exportToHTML(report: Report): string {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <title>Code Review Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
    .container { max-width: 1000px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    h1 { color: #333; border-bottom: 3px solid #007bff; padding-bottom: 10px; }
    h2 { color: #555; margin-top: 30px; }
    .summary { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin: 20px 0; }
    .stat-box { background: #f8f9fa; padding: 15px; border-radius: 5px; border-left: 4px solid #007bff; }
    .stat-box strong { color: #007bff; font-size: 1.3em; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th { background: #007bff; color: white; padding: 12px; text-align: left; }
    td { padding: 10px; border-bottom: 1px solid #ddd; }
    tr:hover { background: #f9f9f9; }
    .recommendation { background: #e8f4f8; border-left: 4px solid #17a2b8; padding: 12px; margin: 10px 0; }
    .footer { text-align: center; color: #999; margin-top: 30px; font-size: 0.9em; }
  </style>
</head>
<body>
  <div class="container">
    <h1>${report.title}</h1>
    <p><strong>Generated:</strong> ${report.generatedAt.toLocaleString()}</p>
    <p><strong>Period:</strong> ${report.period.startDate.toLocaleDateString()} to ${report.period.endDate.toLocaleDateString()}</p>

    <h2>Summary</h2>
    <div class="summary">
      <div class="stat-box">
        <strong>${report.summary.totalReviews}</strong><br>Total Reviews
      </div>
      <div class="stat-box">
        <strong>${report.summary.completedReviews}</strong><br>Completed
      </div>
      <div class="stat-box">
        <strong>${report.summary.averageScore}</strong><br>Average Score
      </div>
      <div class="stat-box">
        <strong>${report.summary.totalIssuesFound}</strong><br>Issues Found
      </div>
    </div>

    <h2>Issues by Severity</h2>
    <table>
      <tr>
        <th>Severity</th>
        <th>Count</th>
      </tr>
      ${Object.entries(report.summary.issuesBySeverity)
        .map(([severity, count]) => `<tr><td>${severity}</td><td>${count}</td></tr>`)
        .join('')}
    </table>

    <h2>Top Repositories</h2>
    <table>
      <tr>
        <th>Repository</th>
        <th>Reviews</th>
        <th>Avg Score</th>
      </tr>
      ${report.topRepositories
        .map(repo => `<tr><td>${repo.name}</td><td>${repo.reviews}</td><td>${repo.averageScore}</td></tr>`)
        .join('')}
    </table>

    <h2>Recommendations</h2>
    ${report.recommendations.map(rec => `<div class="recommendation">${rec}</div>`).join('')}

    <div class="footer">
      Generated by AI Code Reviewer
    </div>
  </div>
</body>
</html>
  `.trim();

  return html;
}

/**
 * Get report export as specified format
 */
export function exportReport(report: Report, format: 'json' | 'csv' | 'html'): ExportFormat {
  switch (format) {
    case 'json':
      return { format: 'json', data: exportToJSON(report) };
    case 'csv':
      return { format: 'csv', data: exportToCSV(report) };
    case 'html':
      return { format: 'html', data: exportToHTML(report) };
    default:
      return { format: 'json', data: exportToJSON(report) };
  }
}
