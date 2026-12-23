import { Check, Plus } from 'lucide-react';
import type { SuggestedRepoItem } from '../types/repository';

export const SUGGESTED_REPOSITORIES: SuggestedRepoItem[] = [
  {
    fullName: 'linconclass/dio-react-calculadora',
    label: 'linconclass/dio-react-calculadora',
    summary: 'Calculadora React — Desafio DIO',
  },
  {
    fullName: 'digitalinnovationone/trilha-react-desafio-2',
    label: 'digitalinnovationone/trilha-react-desafio-2',
    summary: 'Repositório base do desafio DIO',
  },
  {
    fullName: 'facebook/react',
    label: 'facebook/react',
    summary: 'Biblioteca React oficial',
  },
  {
    fullName: 'vitejs/vite',
    label: 'vitejs/vite',
    summary: 'Build tool moderna para front-end',
  },
  {
    fullName: 'tailwindlabs/tailwindcss',
    label: 'tailwindlabs/tailwindcss',
    summary: 'Framework CSS utilitário',
  },
  {
    fullName: 'microsoft/TypeScript',
    label: 'microsoft/TypeScript',
    summary: 'JavaScript com tipagem estática',
  },
];

interface SuggestedReposProps {
  isLoading: boolean;
  isRepositorySaved: (fullName: string) => boolean;
  onSelectSuggestion: (fullName: string) => void;
}

export function SuggestedRepos({
  isLoading,
  isRepositorySaved,
  onSelectSuggestion,
}: SuggestedReposProps) {
  return (
    <div className="mt-5" aria-label="Sugestões rápidas de repositórios">
      <div className="mb-2.5 flex items-center justify-between gap-4">
        <p className="text-xs font-medium text-slate-400">Atalhos rápidos para testar</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SUGGESTED_REPOSITORIES.map((item) => {
          const saved = isRepositorySaved(item.fullName);

          return (
            <button
              key={item.fullName}
              type="button"
              disabled={isLoading}
              onClick={() => onSelectSuggestion(item.fullName)}
              title={item.summary}
              aria-label={
                saved
                  ? `Destacar repositório já salvo ${item.fullName}`
                  : `Buscar e adicionar ${item.fullName}`
              }
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-md border px-3 py-2 font-mono text-xs whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-55 ${
                saved
                  ? 'border-sky-500/35 bg-sky-500/10 text-sky-200 hover:bg-sky-500/15'
                  : 'border-slate-800 bg-[#101624] text-slate-300 hover:border-slate-700 hover:bg-[#151d2f] hover:text-slate-100'
              }`}
            >
              {saved ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
              ) : (
                <Plus className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              )}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
