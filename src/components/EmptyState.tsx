import { BookOpen, Plus } from 'lucide-react';

interface EmptyStateProps {
  isLoading: boolean;
  onQuickAdd: (fullName: string) => void;
}

export function EmptyState({ isLoading, onQuickAdd }: EmptyStateProps) {
  return (
    <section
      id="colecao"
      aria-label="Lista vazia de repositórios"
      className="mt-10 rounded-xl border border-dashed border-slate-800 bg-[#0d1320]/80 px-6 py-12 text-center sm:px-10 sm:py-16"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800 bg-[#101624] text-sky-400">
        <BookOpen className="h-5 w-5" aria-hidden="true" />
      </div>

      <h2 className="mt-5 text-lg font-semibold text-slate-100">
        Sua wiki ainda não tem repositórios salvos
      </h2>

      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
        Busque qualquer repositório público do GitHub acima usando{' '}
        <span className="font-mono text-slate-300">owner/repo</span> ou colando a URL completa para montar sua coleção persistida localmente.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          disabled={isLoading}
          onClick={() => onQuickAdd('digitalinnovationone/trilha-react-desafio-2')}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2f81f7] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors duration-150 hover:bg-[#4493f8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Adicionar desafio da DIO</span>
        </button>

        <button
          type="button"
          disabled={isLoading}
          onClick={() => onQuickAdd('facebook/react')}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700 bg-[#101624] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-slate-200 transition-colors duration-150 hover:border-slate-600 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Adicionar facebook/react</span>
        </button>
      </div>
    </section>
  );
}
