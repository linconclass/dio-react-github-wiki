import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchGitHubRepository,
  GitHubServiceError,
  parseRepositoryInput,
} from '../services/githubService';
import type {
  RepositorySortOption,
  WikiErrorState,
  WikiRepository,
} from '../types/repository';

const STORAGE_KEY = 'dio-github-wiki:repositories:v1';
const SEEDED_SLUGS_KEY = 'dio-github-wiki:seeded-slugs:v1';
const DEFAULT_AUTO_REPOS = ['linconclass/dio-react-calculadora'] as const;
const HIGHLIGHT_DURATION_MS = 3200;

function isValidStoredRepository(item: unknown): item is WikiRepository {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Partial<WikiRepository>;
  return (
    typeof candidate.id === 'number' &&
    typeof candidate.fullName === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.htmlUrl === 'string' &&
    typeof candidate.stargazersCount === 'number' &&
    typeof candidate.forksCount === 'number' &&
    Boolean(candidate.owner) &&
    typeof candidate.owner?.login === 'string'
  );
}

function loadRepositoriesFromStorage(): WikiRepository[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidStoredRepository);
  } catch {
    return [];
  }
}

function persistRepositoriesToStorage(repositories: WikiRepository[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(repositories));
  } catch {
    // Gracefully ignore storage quota or private-mode restrictions
  }
}

function loadSeededSlugs(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(SEEDED_SLUGS_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(
      parsed
        .filter((value): value is string => typeof value === 'string')
        .map((value) => value.toLowerCase()),
    );
  } catch {
    return new Set();
  }
}

function markSlugAsSeeded(slug: string): void {
  if (typeof window === 'undefined') return;
  try {
    const seeded = loadSeededSlugs();
    seeded.add(slug.toLowerCase());
    window.localStorage.setItem(SEEDED_SLUGS_KEY, JSON.stringify(Array.from(seeded)));
  } catch {
    // Gracefully ignore storage quota or private-mode restrictions
  }
}

export function useWikiRepositories() {
  const [repositories, setRepositories] = useState<WikiRepository[]>(() =>
    loadRepositoriesFromStorage(),
  );
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<WikiErrorState | null>(null);
  const [highlightedRepoId, setHighlightedRepoId] = useState<number | null>(null);
  const [statusAnnouncement, setStatusAnnouncement] = useState('');
  const [filterText, setFilterText] = useState('');
  const [sortBy, setSortBy] = useState<RepositorySortOption>('recent');

  const abortControllerRef = useRef<AbortController | null>(null);
  const highlightTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    persistRepositoriesToStorage(repositories);
  }, [repositories]);

  useEffect(() => {
    const seededSlugs = loadSeededSlugs();
    const pendingSlugs = DEFAULT_AUTO_REPOS.filter((fullName) => {
      const normalized = fullName.toLowerCase();
      if (seededSlugs.has(normalized)) return false;
      return !repositories.some((repo) => repo.fullName.toLowerCase() === normalized);
    });

    if (pendingSlugs.length === 0) return;

    const controller = new AbortController();
    let isCancelled = false;

    const seedDefaults = async () => {
      setIsLoading(true);
      try {
        for (const rawSlug of pendingSlugs) {
          const parsed = parseRepositoryInput(rawSlug);
          const fetchedRepo = await fetchGitHubRepository(parsed, controller.signal);
          if (isCancelled) return;

          markSlugAsSeeded(rawSlug);
          setRepositories((prev) => {
            if (
              prev.some(
                (repo) =>
                  repo.id === fetchedRepo.id ||
                  repo.fullName.toLowerCase() === fetchedRepo.fullName.toLowerCase(),
              )
            ) {
              return prev;
            }
            return [fetchedRepo, ...prev];
          });
          setStatusAnnouncement(
            `Repositório ${fetchedRepo.fullName} adicionado automaticamente à wiki.`,
          );
        }
      } catch {
        // Silent fail on background auto-seed; user can still add via search or quick shortcut
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void seedDefaults();

    return () => {
      isCancelled = true;
      controller.abort();
    };
    // Intentionally run once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (highlightTimeoutRef.current !== null) {
        window.clearTimeout(highlightTimeoutRef.current);
      }
    };
  }, []);

  const triggerHighlight = useCallback((repoId: number) => {
    if (highlightTimeoutRef.current !== null) {
      window.clearTimeout(highlightTimeoutRef.current);
    }
    setHighlightedRepoId(repoId);
    highlightTimeoutRef.current = window.setTimeout(() => {
      setHighlightedRepoId(null);
      highlightTimeoutRef.current = null;
    }, HIGHLIGHT_DURATION_MS);
  }, []);

  const dismissError = useCallback(() => {
    setError(null);
  }, []);

  const savedFullNames = useMemo(() => {
    return new Set(repositories.map((repo) => repo.fullName.toLowerCase()));
  }, [repositories]);

  const isRepositorySaved = useCallback(
    (fullName: string) => savedFullNames.has(fullName.toLowerCase()),
    [savedFullNames],
  );

  const searchAndAddRepository = useCallback(
    async (inputOverride?: string): Promise<boolean> => {
      const targetInput = typeof inputOverride === 'string' ? inputOverride : query;

      if (typeof inputOverride === 'string') {
        setQuery(inputOverride);
      }

      setError(null);

      let parsedSlug;
      try {
        parsedSlug = parseRepositoryInput(targetInput);
      } catch (err) {
        if (err instanceof GitHubServiceError) {
          setError(err.toErrorState());
          setStatusAnnouncement(`${err.title}. ${err.message}`);
          return false;
        }
        throw err;
      }

      // Check local duplicate before consuming GitHub API rate limit
      const existingBySlug = repositories.find(
        (repo) => repo.fullName.toLowerCase() === parsedSlug.fullName.toLowerCase(),
      );

      if (existingBySlug) {
        setFilterText('');
        triggerHighlight(existingBySlug.id);
        setError({
          code: 'DUPLICATE',
          severity: 'warning',
          title: 'Repositório já adicionado à wiki',
          message: `"${existingBySlug.fullName}" já está salvo na sua lista e foi destacado abaixo.`,
          suggestion: 'Tente buscar outro repositório ou explore uma das sugestões rápidas.',
        });
        setStatusAnnouncement(`Repositório ${existingBySlug.fullName} já está salvo na wiki.`);
        return false;
      }

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setStatusAnnouncement(`Buscando repositório ${parsedSlug.fullName} no GitHub.`);

      try {
        const fetchedRepo = await fetchGitHubRepository(parsedSlug, controller.signal);

        // Secondary duplicate check by numeric GitHub ID (covers renamed/redirected repositories)
        const existingById = repositories.find((repo) => repo.id === fetchedRepo.id);
        if (existingById) {
          setFilterText('');
          triggerHighlight(existingById.id);
          setError({
            code: 'DUPLICATE',
            severity: 'warning',
            title: 'Repositório já adicionado à wiki',
            message: `"${fetchedRepo.fullName}" corresponde ao repositório "${existingById.fullName}" já salvo.`,
            suggestion: 'O card correspondente foi destacado na lista abaixo.',
          });
          setStatusAnnouncement(`Repositório ${fetchedRepo.fullName} já está salvo na wiki.`);
          return false;
        }

        setRepositories((prev) => [fetchedRepo, ...prev]);
        setQuery('');
        setFilterText('');
        setError(null);
        setStatusAnnouncement(`Repositório ${fetchedRepo.fullName} adicionado com sucesso à wiki.`);
        return true;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return false;
        }

        if (err instanceof GitHubServiceError) {
          setError(err.toErrorState());
          setStatusAnnouncement(`${err.title}. ${err.message}`);
          return false;
        }

        const fallbackError: WikiErrorState = {
          code: 'UNKNOWN',
          severity: 'error',
          title: 'Não foi possível concluir a busca',
          message: 'Ocorreu um erro inesperado ao consultar o repositório.',
          suggestion: 'Tente novamente em alguns instantes.',
        };
        setError(fallbackError);
        setStatusAnnouncement(fallbackError.message);
        return false;
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setIsLoading(false);
      }
    },
    [query, repositories, triggerHighlight],
  );

  const removeRepository = useCallback((id: number) => {
    setRepositories((prev) => {
      const target = prev.find((repo) => repo.id === id);
      if (target) {
        setStatusAnnouncement(`Repositório ${target.fullName} removido da wiki.`);
      }
      return prev.filter((repo) => repo.id !== id);
    });
    setHighlightedRepoId((current) => (current === id ? null : current));
  }, []);

  const clearAllRepositories = useCallback(() => {
    setRepositories([]);
    setFilterText('');
    setHighlightedRepoId(null);
    setError(null);
    setStatusAnnouncement('Todos os repositórios foram removidos da wiki.');
  }, []);

  const visibleRepositories = useMemo(() => {
    const normalizedFilter = filterText.trim().toLowerCase();

    const filtered = normalizedFilter
      ? repositories.filter((repo) => {
          const inName = repo.fullName.toLowerCase().includes(normalizedFilter);
          const inDesc = (repo.description ?? '').toLowerCase().includes(normalizedFilter);
          const inLang = (repo.language ?? '').toLowerCase().includes(normalizedFilter);
          return inName || inDesc || inLang;
        })
      : repositories;

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'stars':
          return b.stargazersCount - a.stargazersCount;
        case 'forks':
          return b.forksCount - a.forksCount;
        case 'name':
          return a.fullName.localeCompare(b.fullName, 'pt-BR');
        case 'recent':
        default:
          return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
      }
    });
  }, [repositories, filterText, sortBy]);

  return {
    repositories,
    visibleRepositories,
    query,
    setQuery,
    isLoading,
    error,
    dismissError,
    highlightedRepoId,
    statusAnnouncement,
    filterText,
    setFilterText,
    sortBy,
    setSortBy,
    isRepositorySaved,
    searchAndAddRepository,
    removeRepository,
    clearAllRepositories,
  };
}
