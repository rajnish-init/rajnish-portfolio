import { ArrowUpRight, GitCommitHorizontal } from 'lucide-react'
import { getGitHubActivity, githubUsername } from '@/lib/github'

const dateFormat = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

export async function GitHubActivity({ profileUrl }: { profileUrl: string }) {
  const username = githubUsername(profileUrl)
  const activity = await getGitHubActivity(username)

  return (
    <div className="github surface">
      <h3><GitCommitHorizontal size={18} aria-hidden="true" /> Latest on GitHub</h3>
      {activity && activity.repos.length > 0 ? (
        <>
          <p className="github-meta">{activity.publicRepos} public repositories · most recently pushed</p>
          <ul className="github-repos">
            {activity.repos.map(({ name, description, language, url, pushedAt }) => (
              <li key={name}>
                <a href={url}>{name}</a>
                {description && <p>{description}</p>}
                <span className="github-repo-meta">
                  {language && <span>{language}</span>}
                  <time dateTime={pushedAt}>Updated {dateFormat.format(new Date(pushedAt))}</time>
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="github-meta">Code, experiments, and infrastructure repositories live on GitHub.</p>
      )}
      <a className="work-link" href={profileUrl}>@{username} on GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>
    </div>
  )
}

