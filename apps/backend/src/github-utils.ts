/**
 * GitHub Integration Utilities
 * Handles GitHub API interactions and webhook processing
 */

export interface GitHubPullRequest {
  id: number;
  number: number;
  title: string;
  description: string;
  author: string;
  status: 'open' | 'closed' | 'merged';
  createdAt: Date;
  updatedAt: Date;
  url: string;
  commits: number;
  filesChanged: number;
  additions: number;
  deletions: number;
}

export interface GitHubDiff {
  file: string;
  status: 'added' | 'modified' | 'removed';
  additions: number;
  deletions: number;
  patch: string;
}

export interface WebhookPayload {
  action: string;
  pull_request: any;
  repository: any;
  sender: any;
}

/**
 * Parse GitHub webhook payload
 */
export function parseWebhookPayload(payload: any): {
  action: string;
  prNumber: number;
  repoName: string;
  repoUrl: string;
  author: string;
  title: string;
  description: string;
} | null {
  try {
    if (!payload.pull_request) return null;

    const pr = payload.pull_request;
    return {
      action: payload.action,
      prNumber: pr.number,
      repoName: payload.repository.name,
      repoUrl: payload.repository.html_url,
      author: pr.user.login,
      title: pr.title,
      description: pr.body || ''
    };
  } catch (error) {
    console.error('Failed to parse webhook payload:', error);
    return null;
  }
}

/**
 * Extract code diff from PR
 */
export function extractDiffsFromPatch(patch: string): string {
  return patch
    .split('\n')
    .filter(line => line.startsWith('+') || line.startsWith('-'))
    .filter(line => !line.startsWith('+++') && !line.startsWith('---'))
    .join('\n');
}

/**
 * Calculate PR metrics from diff
 */
export function calculatePRMetrics(diffs: GitHubDiff[]) {
  const totalAdditions = diffs.reduce((sum, d) => sum + d.additions, 0);
  const totalDeletions = diffs.reduce((sum, d) => sum + d.deletions, 0);
  const filesChanged = diffs.length;
  const addedFiles = diffs.filter(d => d.status === 'added').length;
  const modifiedFiles = diffs.filter(d => d.status === 'modified').length;
  const deletedFiles = diffs.filter(d => d.status === 'removed').length;

  return {
    totalAdditions,
    totalDeletions,
    totalChanges: totalAdditions + totalDeletions,
    filesChanged,
    addedFiles,
    modifiedFiles,
    deletedFiles,
    complexity: calculateComplexityScore(filesChanged, totalAdditions, totalDeletions)
  };
}

/**
 * Calculate complexity score for a PR
 */
function calculateComplexityScore(filesChanged: number, additions: number, deletions: number): 'low' | 'medium' | 'high' | 'critical' {
  const totalChanges = additions + deletions;

  if (filesChanged > 20 || totalChanges > 1000) {
    return 'critical';
  } else if (filesChanged > 10 || totalChanges > 500) {
    return 'high';
  } else if (filesChanged > 5 || totalChanges > 200) {
    return 'medium';
  }
  return 'low';
}

/**
 * Generate PR summary from diff
 */
export function generatePRSummary(
  title: string,
  description: string,
  metrics: ReturnType<typeof calculatePRMetrics>
): string {
  const parts = [
    `**Title:** ${title}`,
    `**Changes:** ${metrics.totalChanges} lines across ${metrics.filesChanged} files`,
    `**Additions:** +${metrics.totalAdditions} | **Deletions:** -${metrics.totalDeletions}`,
    `**Complexity:** ${metrics.complexity}`
  ];

  if (description) {
    parts.push(`**Description:** ${description.substring(0, 200)}${description.length > 200 ? '...' : ''}`);
  }

  return parts.join('\n');
}

/**
 * Detect programming language from file extension
 */
export function detectLanguage(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || '';

  const languageMap: Record<string, string> = {
    'ts': 'TypeScript',
    'tsx': 'TypeScript (React)',
    'js': 'JavaScript',
    'jsx': 'JavaScript (React)',
    'py': 'Python',
    'java': 'Java',
    'cs': 'C#',
    'cpp': 'C++',
    'c': 'C',
    'rb': 'Ruby',
    'go': 'Go',
    'rs': 'Rust',
    'php': 'PHP',
    'sql': 'SQL',
    'sh': 'Shell',
    'bash': 'Bash',
    'json': 'JSON',
    'yaml': 'YAML',
    'yml': 'YAML',
    'xml': 'XML',
    'html': 'HTML',
    'css': 'CSS',
    'scss': 'SCSS',
    'less': 'Less'
  };

  return languageMap[ext] || 'Unknown';
}

/**
 * Create GitHub commit status
 */
export function createCommitStatus(
  score: number,
  criticalIssues: number
): { state: 'success' | 'failure' | 'pending'; description: string } {
  if (criticalIssues > 0) {
    return {
      state: 'failure',
      description: `Code review failed: ${criticalIssues} critical issue${criticalIssues > 1 ? 's' : ''} found`
    };
  } else if (score < 60) {
    return {
      state: 'failure',
      description: `Code review score: ${score}/100 - Below quality threshold`
    };
  } else if (score < 80) {
    return {
      state: 'pending',
      description: `Code review score: ${score}/100 - Needs improvement`
    };
  }
  return {
    state: 'success',
    description: `Code review passed: ${score}/100`
  };
}

/**
 * Format issues for GitHub PR comment
 */
export function formatIssuesForGitHub(issues: any[], score: number): string {
  if (issues.length === 0) {
    return `## ✅ Code Review Passed\n\n**Score:** ${score}/100\n\nNo issues found. Great work!`;
  }

  const critical = issues.filter(i => i.severity === 'critical');
  const high = issues.filter(i => i.severity === 'high');
  const medium = issues.filter(i => i.severity === 'medium');
  const low = issues.filter(i => i.severity === 'low');

  let comment = `## 🔍 Code Review Results\n\n**Score:** ${score}/100\n\n`;

  if (critical.length > 0) {
    comment += `### 🚨 Critical Issues (${critical.length})\n`;
    critical.forEach((issue, idx) => {
      comment += `${idx + 1}. **${issue.title}** (Line ${issue.line})\n`;
      comment += `   ${issue.description}\n`;
      comment += `   💡 Fix: ${issue.suggestedFix}\n\n`;
    });
  }

  if (high.length > 0) {
    comment += `### ⚠️ High Priority Issues (${high.length})\n`;
    high.slice(0, 5).forEach((issue, idx) => {
      comment += `${idx + 1}. **${issue.title}** (Line ${issue.line})\n`;
      comment += `   💡 Fix: ${issue.suggestedFix}\n`;
    });
    if (high.length > 5) {
      comment += `   ... and ${high.length - 5} more\n`;
    }
    comment += '\n';
  }

  if (medium.length > 0) {
    comment += `### ℹ️ Medium Priority Issues (${medium.length})\n`;
    comment += `   ${medium.length} issue${medium.length > 1 ? 's' : ''} found. Review suggested fixes.\n\n`;
  }

  if (low.length > 0) {
    comment += `### 💬 Low Priority Issues (${low.length})\n`;
    comment += `   ${low.length} suggestion${low.length > 1 ? 's' : ''} for improvement.\n\n`;
  }

  comment += `---\n*Review generated by AI Code Reviewer*`;

  return comment;
}

/**
 * Validate webhook signature
 */
export function validateWebhookSignature(payload: string, signature: string, secret: string): boolean {
  const crypto = require('crypto');
  const hash = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  const expectedSignature = `sha256=${hash}`;
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

/**
 * Get priority issues for display
 */
export function getPriorityIssues(issues: any[], limit: number = 3): any[] {
  // Sort by severity and return top issues
  const severityOrder: Record<string, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3
  };

  return issues
    .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])
    .slice(0, limit);
}
