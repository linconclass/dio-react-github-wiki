import type {
  GitHubRepositoryApiResponse,
  ParsedRepositorySlug,
  WikiErrorCode,
  WikiErrorState,
  WikiRepository,
} from '../types/repository';

const GITHUB_API_BASE_URL = 'https://api.github.com/repos';
const OWNER_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
const REPO_PATTERN = /^[a-zA-Z0-9._-]{1,100}$/;

export class GitHubServiceError extends Error {
  public readonly code: WikiErrorCode;
  public readonly severity: 'error' | 'warning';
  public readonly title: string;
  public readonly suggestion?: string;

  constructor(errorState: WikiErrorState) {
    super(errorState.message);
    this.name = 'GitHubServiceError';
    this.code = errorState.code;
    this.severity = errorState.severity;
    this.title = errorState.title;
    this.suggestion = errorState.suggestion;
  }

  toErrorState(): WikiErrorState {
    return {
      code: this.code,
      severity: this.severity,
      title: this.title,
      message: this.message,
      suggestion: this.suggestion,
    };
  }
}

export function parseRepositoryInput(rawInput: string): ParsedRepositorySlug {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    throw new GitHubServiceError({
      code: 'EMPTY_INPUT',
      severity: 'error',
      title: 'Campo de busca vazio',
      message: 'Informe um repositório no formato usuario/repositorio ou cole a URL completa do GitHub.',
      suggestion: 'Exemplo: facebook/react ou https://github.com/digitalinnovationone/trilha-react-desafio-2',
    });
  }

  let candidate = trimmed;

  // Normalize URL inputs (with or without protocol)
  const looksLikeUrl =
    /^https?:\/\//i.test(candidate) ||
    /^(?:www\.)?github\.com\//i.test(candidate);

  if (looksLikeUrl) {
    const withProtocol = /^https?:\/\//i.test(candidate)
      ? candidate
      : `https://${candidate}`;

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(withProtocol);
    } catch {
      throw new GitHubServiceError({
        code: 'INVALID_FORMAT',
        severity: 'error',
        title: 'URL do GitHub inválida',
        message: 'Não foi possível interpretar a URL informada.',
        suggestion: 'Use uma URL como https://github.com/owner/repo ou digite apenas owner/repo.',
      });
    }

    const hostname = parsedUrl.hostname.toLowerCase();
    if (hostname !== 'github.com' && hostname !== 'www.github.com') {
      throw new GitHubServiceError({
        code: 'INVALID_FORMAT',
        severity: 'error',
        title: 'Domínio não suportado',
        message: 'A busca aceita apenas endereços do domínio github.com.',
        suggestion: 'Exemplo válido: https://github.com/facebook/react',
      });
    }

    const segments = parsedUrl.pathname
      .split('/')
      .map((segment) => segment.trim())
      .filter(Boolean);

    if (segments.length < 2) {
      throw new GitHubServiceError({
        code: 'INVALID_FORMAT',
        severity: 'error',
        title: 'URL incompleta',
        message: 'A URL precisa conter o usuário/organização e o nome do repositório.',
        suggestion: 'Exemplo válido: https://github.com/digitalinnovationone/trilha-react-desafio-2',
      });
    }

    candidate = `${segments[0]}/${segments[1]}`;
  }

  // Strip leading/trailing slashes and optional .git suffix
  const cleaned = candidate.replace(/^\/+|\/+$/g, '');
  const parts = cleaned.split('/').filter(Boolean);

  if (parts.length !== 2) {
    throw new GitHubServiceError({
      code: 'INVALID_FORMAT',
      severity: 'error',
      title: 'Formato de repositório inválido',
      message: `O valor "${trimmed}" não segue o padrão owner/repo.`,
      suggestion: 'Digite usuario/repositorio (ex.: facebook/react) ou cole a URL completa do GitHub.',
    });
  }

  const owner = parts[0];
  const repo = parts[1].replace(/\.git$/i, '');

  if (!OWNER_PATTERN.test(owner) || !REPO_PATTERN.test(repo) || repo === '.' || repo === '..') {
    throw new GitHubServiceError({
      code: 'INVALID_FORMAT',
      severity: 'error',
      title: 'Nome de usuário ou repositório inválido',
      message: 'Verifique se há espaços ou caracteres não permitidos pelo GitHub.',
      suggestion: 'Exemplo válido: digitalinnovationone/trilha-react-desafio-2',
    });
  }

  return {
    owner,
    repo,
    fullName: `${owner}/${repo}`,
  };
}

function formatRateLimitReset(resetHeader: string | null): string | undefined {
  if (!resetHeader) return undefined;
  const resetSeconds = Number(resetHeader);
  if (!Number.isFinite(resetSeconds) || resetSeconds <= 0) return undefined;

  const resetDate = new Date(resetSeconds * 1000);
  const formattedTime = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(resetDate);

  return `A cota anônima da API do GitHub será renovada por volta das ${formattedTime}.`;
}

function mapApiResponseToWikiRepository(data: GitHubRepositoryApiResponse): WikiRepository {
  const licenseName =
    data.license?.spdx_id && data.license.spdx_id !== 'NOASSERTION'
      ? data.license.spdx_id
      : data.license?.name ?? null;

  return {
    id: data.id,
    name: data.name,
    fullName: data.full_name,
    description: data.description,
    htmlUrl: data.html_url,
    homepage: data.homepage?.trim() ? data.homepage.trim() : null,
    language: data.language,
    stargazersCount: data.stargazers_count,
    forksCount: data.forks_count,
    openIssuesCount: data.open_issues_count,
    watchersCount: data.watchers_count,
    defaultBranch: data.default_branch,
    licenseName,
    topics: Array.isArray(data.topics) ? data.topics.slice(0, 4) : [],
    updatedAt: data.updated_at,
    addedAt: new Date().toISOString(),
    owner: {
      login: data.owner.login,
      avatarUrl: data.owner.avatar_url,
      htmlUrl: data.owner.html_url,
    },
  };
}

export async function fetchGitHubRepository(
  slug: ParsedRepositorySlug,
  signal?: AbortSignal,
): Promise<WikiRepository> {
  const endpoint = `${GITHUB_API_BASE_URL}/${encodeURIComponent(slug.owner)}/${encodeURIComponent(slug.repo)}`;

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        Accept: 'application/vnd.github+json',
      },
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }

    throw new GitHubServiceError({
      code: 'NETWORK_ERROR',
      severity: 'error',
      title: 'Falha de conexão',
      message: 'Não foi possível comunicar com a API pública do GitHub.',
      suggestion: 'Verifique sua conexão com a internet e tente novamente em alguns instantes.',
    });
  }

  if (response.status === 404) {
    throw new GitHubServiceError({
      code: 'NOT_FOUND',
      severity: 'error',
      title: 'Repositório não encontrado',
      message: `O repositório "${slug.fullName}" não foi encontrado no GitHub.`,
      suggestion: 'Confirme a grafia de usuário/repositório e se o repositório é público.',
    });
  }

  if (response.status === 403 || response.status === 429) {
    const remaining = response.headers.get('X-RateLimit-Remaining');
    const resetHint = formatRateLimitReset(response.headers.get('X-RateLimit-Reset'));
    const isRateLimited = response.status === 429 || remaining === '0';

    throw new GitHubServiceError({
      code: 'RATE_LIMIT',
      severity: 'error',
      title: isRateLimited
        ? 'Limite de requisições da API atingido'
        : 'Acesso negado pela API do GitHub',
      message: isRateLimited
        ? 'A API pública do GitHub limita consultas não autenticadas (60 requisições por hora por IP).'
        : 'A API do GitHub recusou temporariamente a requisição.',
      suggestion: resetHint ?? 'Aguarde alguns minutos antes de realizar uma nova consulta.',
    });
  }

  if (!response.ok) {
    throw new GitHubServiceError({
      code: 'UNKNOWN',
      severity: 'error',
      title: 'Erro inesperado na consulta',
      message: `A API do GitHub retornou o status HTTP ${response.status}.`,
      suggestion: 'Tente novamente em alguns instantes.',
    });
  }

  const payload = (await response.json()) as GitHubRepositoryApiResponse;
  return mapApiResponseToWikiRepository(payload);
}
