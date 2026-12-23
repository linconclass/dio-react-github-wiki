import type { FormEvent } from 'react';
import { Loader2, Search, X } from 'lucide-react';

interface SearchBarProps {
  query: string;
  isLoading: boolean;
  hasError: boolean;
  onQueryChange: (value: string) => void;
  onSubmit: () => void;
}

export function SearchBar({
  query,
  isLoading,
  hasError,
  onQueryChange,
  onSubmit,
}: SearchBarProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isLoading) {
      onSubmit();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full"
      aria-label="Buscar repositório no GitHub"
      noValidate
    >
      <label
        htmlFor="github-repo-input"
        className="mb-2 block text-sm font-medium text-slate-300"
      >
        Repositório ou URL do GitHub
      </label>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />

          <input
            id="github-repo-input"
            name="repository"
            type="text"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="owner/repo ou https://github.com/owner/repo"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            disabled={isLoading}
            aria-invalid={hasError}
            aria-describedby="github-repo-helper"
            className={`min-h-[48px] w-full rounded-lg border bg-[#101624] py-3 pr-11 pl-11 font-mono text-sm text-slate-100 placeholder:font-sans placeholder:text-slate-500 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-65 ${
              hasError
                ? 'border-red-500/60 hover:border-red-400/70'
                : 'border-slate-800 hover:border-slate-700'
            }`}
          />

          {query.length > 0 && !isLoading && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Limpar campo de busca"
              className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-slate-800/80 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          aria-label={isLoading ? 'Buscando repositório no GitHub' : 'Buscar repositório'}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2f81f7] px-6 py-3 text-sm font-semibold whitespace-nowrap text-white transition-colors duration-150 hover:bg-[#4493f8] active:bg-[#1f6feb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Buscando...</span>
            </>
          ) : (
            <>
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Buscar</span>
            </>
          )}
        </button>
      </div>

      <p id="github-repo-helper" className="mt-2.5 text-xs text-slate-400">
        Aceita slugs como <span className="font-mono text-slate-300">facebook/react</span> ou links completos como{' '}
        <span className="font-mono text-slate-300">
          https://github.com/digitalinnovationone/trilha-react-desafio-2
        </span>
      </p>
    </form>
  );
}
