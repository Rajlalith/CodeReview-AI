import axios from 'axios';

const GITHUB_API_BASE = 'https://api.github.com';

export async function getGitHubUser(accessToken: string) {
  try {
    const response = await axios.get(`${GITHUB_API_BASE}/user`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github.v3+json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Failed to fetch GitHub user:', error);
    throw error;
  }
}

export async function getGitHubUserRepositories(
  accessToken: string,
  username: string
) {
  try {
    const response = await axios.get(
      `${GITHUB_API_BASE}/users/${username}/repos`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/vnd.github.v3+json',
        },
        params: {
          per_page: 100,
          sort: 'updated',
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Failed to fetch GitHub repositories:', error);
    throw error;
  }
}

export async function createGitHubWebhook(
  accessToken: string,
  owner: string,
  repo: string,
  webhookUrl: string
) {
  try {
    const response = await axios.post(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}/hooks`,
      {
        name: 'web',
        active: true,
        events: ['pull_request', 'push'],
        config: {
          url: webhookUrl,
          content_type: 'json',
        },
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/vnd.github.v3+json',
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Failed to create GitHub webhook:', error);
    throw error;
  }
}

export async function postCodeReviewComment(
  accessToken: string,
  owner: string,
  repo: string,
  pullNumber: number,
  body: string
) {
  try {
    const response = await axios.post(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}/issues/${pullNumber}/comments`,
      { body },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/vnd.github.v3+json',
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Failed to post comment:', error);
    throw error;
  }
}
