/**
 * Centralized query keys for React Query.
 * Avoid typos and keep keys consistent across the app.
 *
 * Usage:
 *   queryKey: queryKeys.repos.all
 *   queryKey: queryKeys.repos.detail(owner, repo)
 *   queryKey: queryKeys.repos.pulls(owner, repo)
 */
export const queryKeys = {
  all: ["app"] as const,
  github: {
    all: ["github"] as const,
    dashboard: ["github", "dashboard"] as const,
    repos: {
      all: ["github", "repos"] as const,
      detail: (owner: string, repo: string) =>
        ["github", "repos", owner, repo] as const,
      pulls: (owner: string, repo: string) =>
        ["github", "repos", owner, repo, "pulls"] as const,
      pullDetail: (owner: string, repo: string, pullNumber: string) =>
        ["github", "repos", owner, repo, "pulls", pullNumber] as const,
      pullCommits: (owner: string, repo: string, pullNumber: string) =>
        [
          "github",
          "repos",
          owner,
          repo,
          "pulls",
          pullNumber,
          "commits",
        ] as const,
      commits: (owner: string, repo: string) =>
        ["github", "repos", owner, repo, "commits"] as const,
      commitDetail: (owner: string, repo: string, sha: string) =>
        ["github", "repos", owner, repo, "commits", sha] as const,
      contents: (owner: string, repo: string, path: string) =>
        ["github", "repos", owner, repo, "contents", path] as const,
    },
    connectedRepos: ["github", "connected-repos"] as const,
  },
  user: {
    all: ["user"] as const,
    accounts: ["user", "accounts"] as const,
  },
} as const;
