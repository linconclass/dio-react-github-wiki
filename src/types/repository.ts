export interface GitHubOwner {
  login: string;
  avatarUrl: string;
  htmlUrl: string;
}

export interface GitHubRepositoryApiResponse {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  watchers_count: number;
  default_branch: string;
  updated_at: string;
  topics?: string[];
  license: {
    spdx_id: string | null;
    name: string;
  } | null;
  owner: {
    login: string;
    avatar_url: string;
    html_url: string;
  };
}

export interface WikiRepository {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  openIssuesCount: number;
  watchersCount: number;
  defaultBranch: string;
  licenseName: string | null;
  topics: string[];
  updatedAt: string;
  addedAt: string;
  owner: GitHubOwner;
}

export type WikiErrorCode =
  | 'EMPTY_INPUT'
  | 'INVALID_FORMAT'
  | 'NOT_FOUND'
  | 'RATE_LIMIT'
  | 'NETWORK_ERROR'
  | 'DUPLICATE'
  | 'UNKNOWN';

export interface WikiErrorState {
  code: WikiErrorCode;
  severity: 'error' | 'warning';
  title: string;
  message: string;
  suggestion?: string;
}

export interface ParsedRepositorySlug {
  owner: string;
  repo: string;
  fullName: string;
}

export interface SuggestedRepoItem {
  fullName: string;
  label: string;
  summary: string;
}

export type RepositorySortOption = 'recent' | 'stars' | 'forks' | 'name';
