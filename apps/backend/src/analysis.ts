/**
 * Code Analysis Engine
 * Analyzes code and generates review insights
 */

export interface CodeIssue {
  type: 'security' | 'performance' | 'quality' | 'best_practices';
  severity: 'critical' | 'high' | 'medium' | 'low';
  line: number;
  title: string;
  description: string;
  suggestedFix: string;
}

export interface AnalysisResult {
  score: number;
  issues: CodeIssue[];
  summary: string;
  recommendations: string[];
}

/**
 * Analyze code content for common issues
 */
export function analyzeCode(code: string): AnalysisResult {
  const issues: CodeIssue[] = [];
  const lines = code.split('\n');
  let score = 100;

  // Check for console.log statements (low priority quality issue)
  lines.forEach((line, index) => {
    if (/console\.(log|debug|info)/.test(line)) {
      issues.push({
        type: 'quality',
        severity: 'low',
        line: index + 1,
        title: 'Debug Statement Found',
        description: 'console.log statements should be removed in production code',
        suggestedFix: 'Remove or use proper logging library'
      });
      score -= 2;
    }
  });

  // Check for hardcoded credentials (security critical)
  lines.forEach((line, index) => {
    if (/(password|api_key|secret|token)\s*[=:]\s*['"][^'"]{8,}['"]/.test(line.toLowerCase())) {
      issues.push({
        type: 'security',
        severity: 'critical',
        line: index + 1,
        title: 'Hardcoded Credentials',
        description: 'Credentials should never be hardcoded in source code',
        suggestedFix: 'Use environment variables or secure vaults'
      });
      score -= 15;
    }
  });

  // Check for unhandled promises (quality issue)
  lines.forEach((line, index) => {
    if (/\.then\(/.test(line) && !/(await|catch)/.test(lines[index + 1] || '')) {
      issues.push({
        type: 'quality',
        severity: 'medium',
        line: index + 1,
        title: 'Potential Unhandled Promise Rejection',
        description: '.then() used without .catch() handler',
        suggestedFix: 'Add .catch() handler or use try/catch with async/await'
      });
      score -= 5;
    }
  });

  // Check for security vulnerabilities (SQL injection patterns)
  lines.forEach((line, index) => {
    if (/(query|sql)\s*\(\s*['"`]\s*\$|query\s*\(\s*\$|\+.*\$/.test(line)) {
      issues.push({
        type: 'security',
        severity: 'high',
        line: index + 1,
        title: 'SQL Injection Risk',
        description: 'Potential SQL injection vulnerability detected',
        suggestedFix: 'Use parameterized queries or prepared statements'
      });
      score -= 12;
    }
  });

  // Check for performance issues (nested loops)
  let openBraces = 0;
  let maxNesting = 0;
  let maxNestingLine = 0;
  lines.forEach((line, index) => {
    openBraces += (line.match(/{/g) || []).length;
    openBraces -= (line.match(/}/g) || []).length;
    
    if (openBraces > maxNesting) {
      maxNesting = openBraces;
      maxNestingLine = index + 1;
    }
  });

  if (maxNesting > 4) {
    issues.push({
      type: 'performance',
      severity: 'medium',
      line: maxNestingLine,
      title: 'Deep Nesting Detected',
      description: `Code nesting level of ${maxNesting} detected, may impact readability and performance`,
      suggestedFix: 'Refactor to reduce nesting depth, extract methods'
    });
    score -= 5;
  }

  // Check for performance issues (large files)
  if (lines.length > 500) {
    issues.push({
      type: 'quality',
      severity: 'medium',
      line: 1,
      title: 'File Too Large',
      description: `File has ${lines.length} lines, exceeds recommended 500 lines`,
      suggestedFix: 'Split into smaller, more focused modules'
    });
    score -= 5;
  }

  // Check for best practices (proper error handling)
  lines.forEach((line, index) => {
    if (/throw\s+new\s+Error/.test(line) && !/try|catch/.test(lines.slice(Math.max(0, index - 5), index).join('\n'))) {
      issues.push({
        type: 'best_practices',
        severity: 'low',
        line: index + 1,
        title: 'Uncontextualized Error Throw',
        description: 'Error is thrown without surrounding try/catch context',
        suggestedFix: 'Wrap in try/catch or document error handling'
      });
      score -= 2;
    }
  });

  // Ensure score stays between 0-100
  score = Math.max(0, Math.min(100, score));

  const summary = generateSummary(issues, score);
  const recommendations = generateRecommendations(issues);

  return {
    score,
    issues,
    summary,
    recommendations
  };
}

/**
 * Generate a summary of the analysis
 */
function generateSummary(issues: CodeIssue[], score: number): string {
  if (issues.length === 0) {
    return 'Code looks good! No critical issues detected. Keep up the quality standards.';
  }

  const critical = issues.filter(i => i.severity === 'critical');
  const high = issues.filter(i => i.severity === 'high');
  const medium = issues.filter(i => i.severity === 'medium');
  const low = issues.filter(i => i.severity === 'low');

  const parts = [];
  if (critical.length > 0) parts.push(`${critical.length} critical issue${critical.length > 1 ? 's' : ''}`);
  if (high.length > 0) parts.push(`${high.length} high-severity issue${high.length > 1 ? 's' : ''}`);
  if (medium.length > 0) parts.push(`${medium.length} medium-severity issue${medium.length > 1 ? 's' : ''}`);

  return `Found ${parts.join(', ')}. Code review score: ${score}/100.`;
}

/**
 * Generate actionable recommendations
 */
function generateRecommendations(issues: CodeIssue[]): string[] {
  const recommendations: string[] = [];

  const hasSecurityIssues = issues.some(i => i.type === 'security');
  if (hasSecurityIssues) {
    recommendations.push('🔒 Address security vulnerabilities - use parameterized queries and avoid hardcoding credentials');
  }

  const hasPerformanceIssues = issues.some(i => i.type === 'performance');
  if (hasPerformanceIssues) {
    recommendations.push('⚡ Optimize performance - reduce nesting depth and avoid N+1 queries');
  }

  const hasQualityIssues = issues.some(i => i.type === 'quality');
  if (hasQualityIssues) {
    recommendations.push('✨ Improve code quality - remove debug statements and add proper error handling');
  }

  const hasBestPracticeIssues = issues.some(i => i.type === 'best_practices');
  if (hasBestPracticeIssues) {
    recommendations.push('📚 Follow best practices - implement proper error handling and documentation');
  }

  if (recommendations.length === 0) {
    recommendations.push('✅ Great job! Code follows best practices and standards.');
  }

  return recommendations;
}

/**
 * Calculate complexity score based on issues
 */
export function calculateComplexityScore(issues: CodeIssue[]): number {
  let score = 100;
  
  issues.forEach(issue => {
    switch (issue.severity) {
      case 'critical':
        score -= 20;
        break;
      case 'high':
        score -= 10;
        break;
      case 'medium':
        score -= 5;
        break;
      case 'low':
        score -= 2;
        break;
    }
  });

  return Math.max(0, Math.min(100, score));
}

/**
 * Get issue statistics
 */
export function getIssueStats(issues: CodeIssue[]) {
  return {
    total: issues.length,
    bySeverity: {
      critical: issues.filter(i => i.severity === 'critical').length,
      high: issues.filter(i => i.severity === 'high').length,
      medium: issues.filter(i => i.severity === 'medium').length,
      low: issues.filter(i => i.severity === 'low').length
    },
    byType: {
      security: issues.filter(i => i.type === 'security').length,
      performance: issues.filter(i => i.type === 'performance').length,
      quality: issues.filter(i => i.type === 'quality').length,
      best_practices: issues.filter(i => i.type === 'best_practices').length
    }
  };
}
