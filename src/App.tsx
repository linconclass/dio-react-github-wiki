import { useMemo } from 'react';
import { ExternalLink } from 'lucide-react';
import { EmptyState } from './components/EmptyState';
import { ErrorBanner } from './components/ErrorBanner';
import { RepositoryList } from './components/RepositoryList';
import { SearchBar } from './components/SearchBar';
import { SuggestedRepos } from './components/SuggestedRepos';
import { useWikiRepositories } from './hooks/useWikiRepositories';

const DIO_REFERENCE_URL =
  'https://github.com/digitalinnovationone/trilha-react-desafio-2';

const compactNumberFormatter = new Intl.NumberFormat('pt-BR');

export default function App() {
  const {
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
  } = useWikiRepositories();

  const collectionTotals = useMemo(() => {
    return repositories.reduce(
      (acc, repo) => {
        acc.stars += repo.stargazersCount;
        acc.forks += repo.forksCount;
        return acc;
      },
      { stars: 0, forks: 0 },
    );
  }, [repositories]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (error && (error.code === 'EMPTY_INPUT' || error.code === 'INVALID_FORMAT')) {
      dismissError();
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#090d16] text-slate-100">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-sky-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        Pular para o conteúdo principal
      </a>

      <header className="border-b border-slate-800/80 bg-[#090d16]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
          <a
            href="#buscar"
            className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0 text-slate-100 transition-colors duration-150 hover:text-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            GitHub Wiki
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-6 text-sm font-medium text-slate-400 md:flex"
          >
            <a
              href="#buscar"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              Buscar
            </a>
            <a
              href="#colecao"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              Coleção
            </a>
            <a
              href={DIO_REFERENCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              Desafio DIO
            </a>
          </nav>

          <div className="shrink-0">
            <a
              href={DIO_REFERENCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Abrir repositório de referência da DIO no GitHub"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700/90 bg-[#101624] px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 text-slate-200 transition-colors duration-150 hover:border-slate-600 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              <span>Referência DIO</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main
        id="conteudo-principal"
        className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
      >
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {statusAnnouncement}
        </div>

        <section id="buscar" aria-labelledby="wiki-title">
          <div className="max-w-2xl">
            <h1
              id="wiki-title"
              className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl"
            >
              Wiki de Repositórios do GitHub
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-400">
              Consulte projetos públicos diretamente na API REST do GitHub, acompanhe métricas essenciais e mantenha sua curadoria salva localmente no navegador.
            </p>
          </div>

          {repositories.length > 0 && (
            <div
              aria-label="Resumo da coleção salva"
              className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400"
            >
              <span className="font-mono tabular-nums text-slate-200">
                {compactNumberFormatter.format(repositories.length)}{' '}
                <span className="font-sans text-slate-400">
                  {repositories.length === 1 ? 'repositório' : 'repositórios'}
                </span>
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-200">
                {compactNumberFormatter.format(collectionTotals.stars)}{' '}
                <span className="font-sans text-slate-400">stars somadas</span>
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-200">
                {compactNumberFormatter.format(collectionTotals.forks)}{' '}
                <span className="font-sans text-slate-400">forks somados</span>
              </span>
            </div>
          )}

          <div className="mt-7 rounded-xl border border-slate-800/90 bg-[#0d1320] p-5 sm:p-6">
            <SearchBar
              query={query}
              isLoading={isLoading}
              hasError={Boolean(error && error.severity === 'error')}
              onQueryChange={handleQueryChange}
              onSubmit={() => {
                void searchAndAddRepository();
              }}
            />

            <ErrorBanner error={error} onDismiss={dismissError} />

            <SuggestedRepos
              isLoading={isLoading}
              isRepositorySaved={isRepositorySaved}
              onSelectSuggestion={(fullName) => {
                void searchAndAddRepository(fullName);
              }}
            />
          </div>
        </section>

        {repositories.length === 0 && !isLoading ? (
          <EmptyState
            isLoading={isLoading}
            onQuickAdd={(fullName) => {
              void searchAndAddRepository(fullName);
            }}
          />
        ) : (
          <RepositoryList
            repositories={visibleRepositories}
            totalCount={repositories.length}
            isLoading={isLoading}
            highlightedRepoId={highlightedRepoId}
            filterText={filterText}
            sortBy={sortBy}
            onFilterTextChange={setFilterText}
            onSortByChange={setSortBy}
            onRemoveRepository={removeRepository}
            onClearAll={clearAllRepositories}
          />
        )}
      </main>

      <footer className="mt-16 border-t border-slate-800/80 bg-[#090d16]">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>
            Desafio DIO — Criando Uma Wiki de Repositórios do GitHub Com React.
          </p>
          <a
            href={DIO_REFERENCE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 transition-colors duration-150 hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            digitalinnovationone/trilha-react-desafio-2
          </a>
        </div>
      </footer>
    </div>
  );
}
