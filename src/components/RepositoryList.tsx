import { useEffect, useState } from 'react';
import { Filter, Trash2, X } from 'lucide-react';
import type { RepositorySortOption, WikiRepository } from '../types/repository';
import { RepositoryCard } from './RepositoryCard';

interface RepositoryListProps {
  repositories: WikiRepository[];
  totalCount: number;
  isLoading: boolean;
  highlightedRepoId: number | null;
  filterText: string;
  sortBy: RepositorySortOption;
  onFilterTextChange: (value: string) => void;
  onSortByChange: (value: RepositorySortOption) => void;
  onRemoveRepository: (id: number) => void;
  onClearAll: () => void;
}

const SORT_OPTIONS: { value: RepositorySortOption; label: string }[] = [
  { value: 'recent', label: 'Recentes' },
  { value: 'stars', label: 'Mais stars' },
  { value: 'forks', label: 'Mais forks' },
  { value: 'name', label: 'Nome A–Z' },
];

export function RepositoryList({
  repositories,
  totalCount,
  isLoading,
  highlightedRepoId,
  filterText,
  sortBy,
  onFilterTextChange,
  onSortByChange,
  onRemoveRepository,
  onClearAll,
}: RepositoryListProps) {
  const [confirmingClear, setConfirmingClear] = useState(false);

  useEffect(() => {
    if (totalCount === 0) {
      setConfirmingClear(false);
    }
  }, [totalCount]);

  return (
    <section id="colecao" aria-labelledby="saved-repos-heading" className="mt-10">
      <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="saved-repos-heading"
            className="text-xl font-semibold tracking-tight text-slate-100"
          >
            Repositórios salvos
          </h2>
          <p className="mt-1 text-sm text-slate-400 tabular-nums">
            {totalCount === 1
              ? '1 repositório catalogado na sua wiki local'
              : `${totalCount} repositórios catalogados na sua wiki local`}
          </p>
        </div>

        {totalCount > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {confirmingClear ? (
              <div
                role="group"
                aria-label="Confirmar limpeza da wiki"
                className="flex items-center gap-2"
              >
                <span className="text-xs text-slate-300">Remover todos?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmingClear(false);
                  }}
                  className="min-h-[36px] rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white transition-colors duration-150 hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingClear(false)}
                  className="min-h-[36px] rounded-md border border-slate-700 bg-[#101624] px-3 py-1.5 text-xs font-medium whitespace-nowrap text-slate-300 transition-colors duration-150 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingClear(true)}
                aria-label="Limpar todos os repositórios da wiki"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-800 bg-[#101624] px-3.5 py-2 text-xs font-medium whitespace-nowrap text-slate-300 transition-colors duration-150 hover:border-red-500/40 hover:bg-red-950/30 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Limpar wiki</span>
              </button>
            )}
          </div>
        )}
      </div>

      {totalCount > 1 && (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Filter
              className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="text"
              value={filterText}
              onChange={(event) => onFilterTextChange(event.target.value)}
              placeholder="Filtrar salvos por nome ou linguagem"
              aria-label="Filtrar repositórios salvos"
              className="min-h-[40px] w-full rounded-lg border border-slate-800 bg-[#101624] py-2 pr-9 pl-9 text-xs text-slate-100 placeholder:text-slate-500 transition-colors duration-150 hover:border-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            />
            {filterText && (
              <button
                type="button"
                onClick={() => onFilterTextChange('')}
                aria-label="Limpar filtro"
                className="absolute top-1/2 right-1.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Ordenar repositórios salvos"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-800/90 bg-[#0d1320] p-1"
          >
            {SORT_OPTIONS.map((option) => {
              const active = sortBy === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSortByChange(option.value)}
                  className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                    active
                      ? 'bg-[#1c263b] text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-5 space-y-4">
        {isLoading && (
          <div
            aria-label="Carregando repositório"
            className="rounded-xl border border-slate-800/80 bg-[#101624] p-5 sm:p-6"
          >
            <div className="flex items-start gap-3.5">
              <div className="h-11 w-11 shrink-0 animate-pulse rounded-lg bg-slate-800/90" />
              <div className="flex-1 space-y-2.5">
                <div className="h-5 w-56 animate-pulse rounded bg-slate-800/90" />
                <div className="h-4 w-full max-w-lg animate-pulse rounded bg-slate-800/70" />
              </div>
            </div>
            <div className="mt-5 flex items-center gap-4 border-t border-slate-800/80 pt-4">
              <div className="h-3.5 w-20 animate-pulse rounded bg-slate-800/70" />
              <div className="h-3.5 w-20 animate-pulse rounded bg-slate-800/70" />
              <div className="h-3.5 w-28 animate-pulse rounded bg-slate-800/70" />
            </div>
          </div>
        )}

        {repositories.length > 0 ? (
          repositories.map((repo) => (
            <RepositoryCard
              key={repo.id}
              repository={repo}
              isHighlighted={highlightedRepoId === repo.id}
              onRemove={onRemoveRepository}
            />
          ))
        ) : (
          filterText.trim().length > 0 && (
            <div className="rounded-xl border border-slate-800/80 bg-[#101624] px-6 py-10 text-center">
              <p className="text-sm font-medium text-slate-200">
                Nenhum repositório salvo corresponde a “{filterText}”.
              </p>
              <button
                type="button"
                onClick={() => onFilterTextChange('')}
                className="mt-3 inline-flex min-h-[40px] items-center rounded-lg border border-slate-700 bg-[#151d2f] px-4 py-2 text-xs font-medium text-slate-200 transition-colors duration-150 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                Limpar filtro
              </button>
            </div>
          )
        )}
      </div>
    </section>
  );
}
