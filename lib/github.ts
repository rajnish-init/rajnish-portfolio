import 'server-only'

export type GitHubRepo = {
  name: string
  description: string | null
  language: string | null
  url: string
  pushedAt: string
}

export type GitHubActivity = {
  publicRepos: number
  repos: GitHubRepo[]
}

const API = 'https://api.github.com'
// Refresh at most hourly: well under the unauthenticated limit of 60 requests an hour.
const REVALIDATE_SECONDS = 3600

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-site' },
    next: { revalidate: REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(4000),
  })
  if (!response.ok) throw new Error(`GitHub API ${response.status} for ${path}`)
  return response.json() as Promise<T>
}

/** Latest public, non-fork repositories. Returns null on any failure so the page falls back to static content. */
export async function getGitHubActivity(username: string, limit = 3): Promise<GitHubActivity | null> {
  try {
    const [user, repos] = await Promise.all([
      getJson<{ public_repos: number }>(`/users/${username}`),
      getJson<Array<{ name: string; description: string | null; language: string | null; html_url: string; pushed_at: string; fork: boolean; archived: boolean }>>(
        `/users/${username}/repos?sort=pushed&per_page=20`,
      ),
    ])
    return {
      publicRepos: user.public_repos,
      repos: repos
        .filter(({ fork, archived }) => !fork && !archived)
        .slice(0, limit)
        .map(({ name, description, language, html_url, pushed_at }) => ({
          name,
          description,
          language,
          url: html_url,
          pushedAt: pushed_at,
        })),
    }
  } catch (error) {
    console.error('GitHub activity unavailable', error)
    return null
  }
}

export function githubUsername(profileUrl: string) {
  return new URL(profileUrl).pathname.split('/').filter(Boolean)[0] ?? ''
}
