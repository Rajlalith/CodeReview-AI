import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function analyzeCodeForReview(
  code: string,
  filename: string,
  additionalContext?: string
) {
  try {
    const message = await (anthropic as any).messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: `You are an expert code reviewer. Analyze the following code and provide constructive feedback.

File: ${filename}
${additionalContext ? `Context: ${additionalContext}` : ''}

Code:
\`\`\`
${code}
\`\`\`

Please provide your analysis in JSON format with the following structure:
{
  "issues": [
    {
      "severity": "critical|high|medium|low",
      "type": "code_quality|security|performance|style|documentation|testing",
      "message": "Clear description of the issue",
      "suggestion": "How to fix it"
    }
  ],
  "summary": "Brief overall assessment",
  "score": 0-10,
  "security_issues": [
    {
      "type": "Security Issue Type",
      "description": "Description",
      "severity": "CRITICAL|HIGH|MEDIUM|LOW",
      "remediation": "How to fix"
    }
  ]
}`,
        },
      ],
    });

    const textContent = message.content[0];
    if (textContent.type === 'text') {
      try {
        return JSON.parse(textContent.text);
      } catch {
        return {
          summary: textContent.text,
          issues: [],
          score: 5,
          security_issues: [],
        };
      }
    }

    return {
      summary: 'Unable to analyze code',
      issues: [],
      score: 0,
      security_issues: [],
    };
  } catch (error) {
    console.error('Failed to analyze code:', error);
    throw error;
  }
}

export async function generatePerformanceSuggestions(code: string) {
  try {
    const message = await (anthropic as any).messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `Analyze this code for performance optimization opportunities:

\`\`\`
${code}
\`\`\`

Provide specific, actionable suggestions in JSON format:
{
  "suggestions": [
    {
      "area": "Description of area to optimize",
      "current": "Current approach",
      "improved": "Suggested improvement",
      "impact": "Expected performance improvement percentage"
    }
  ]
}`,
        },
      ],
    });

    const textContent = message.content[0];
    if (textContent.type === 'text') {
      try {
        return JSON.parse(textContent.text);
      } catch {
        return { suggestions: [] };
      }
    }

    return { suggestions: [] };
  } catch (error) {
    console.error('Failed to generate suggestions:', error);
    throw error;
  }
}
