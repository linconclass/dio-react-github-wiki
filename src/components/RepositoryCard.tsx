import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  GitFork,
  Star,
  Trash2,
} from 'lucide-react';
import type { WikiRepository } from '../types/repository';

interface RepositoryCardProps {
  repository: WikiRepository;
  isHighlighted: boolean;
  onRemove: (id: number) => void;
}

const numberFormatter = new Intl.NumberFormat('pt-BR');
const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

function formatUpdatedDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Data indisponível';
  return dateFormatter.format(parsed);
}

function getOwnerInitials(login: string): string {
  const cleaned = login.replace(/[^a-zA-Z0-9]/g, '');
  return (cleaned.slice(0, 2) || 'GH').toUpperCase();
}

export function RepositoryCard({
  repository,
  isHighlighted,
  onRemove,
}: RepositoryCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    if (isHighlighted && cardRef.current) {
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      cardRef.current.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }
  }, [isHighlighted]);

  return (
    <article
      ref={cardRef}
      aria-label={`Repositório ${repository.fullName}`}
      className={`group rounded-xl border bg-[#101624] p-5 transition-colors duration-150 sm:p-6 ${
        isHighlighted
          ? 'repo-card-highlight border-sky-400/75 bg-[#121c30]'
          : 'border-slate-800/90 hover:border-slate-700'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          <a
            href={repository.owner.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Abrir perfil de ${repository.owner.login} no GitHub`}
            className="mt-0.5 shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            {!avatarFailed && repository.owner.avatarUrl ? (
              <img
                src={repository.owner.avatarUrl}
                alt={`Avatar de ${repository.owner.login}`}
                width={44}
                height={44}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-11 w-11 rounded-lg border border-slate-800 bg-slate-900 object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 font-mono text-xs font-semibold text-slate-300"
              >
                {getOwnerInitials(repository.owner.login)}
              </div>
            )}
          </a>

          <div className="min-w-0 flex-1">
            {isHighlighted && (
              <p className="mb-1 text-xs font-semibold text-sky-400">
                Repositório já salvo na wiki
              </p>
            )}

            <h3 className="truncate font-mono text-base font-semibold text-slate-100 sm:text-lg">
              <a
                href={repository.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm transition-colors duration-150 hover:text-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <span className="font-normal text-slate-400">{repository.owner.login}/</span>
                <span>{repository.name}</span>
              </a>
            </h3>

            <p className="mt-1.5 max-w-[70ch] text-sm leading-relaxed text-slate-300">
              {repository.description?.trim()
                ? repository.description
                : 'Sem descrição cadastrada neste repositório.'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
          <a
            href={repository.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Abrir ${repository.fullName} no GitHub em nova aba`}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700/90 bg-[#151d2f] px-3.5 py-2 text-xs font-medium whitespace-nowrap text-slate-200 transition-colors duration-150 hover:border-slate-600 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => onRemove(repository.id)}
            aria-label={`Remover ${repository.fullName} da wiki`}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-800 bg-transparent px-3 py-2 text-xs font-medium whitespace-nowrap text-slate-400 transition-colors duration-150 hover:border-red-500/40 hover:bg-red-950/35 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remover</span>
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 border-t border-slate-800/80 pt-4 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-slate-200">
            <Star className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            <span>{numberFormatter.format(repository.stargazersCount)}</span>
            <span className="font-sans text-slate-400">stars</span>
          </span>

          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-slate-200">
            <GitFork className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>{numberFormatter.format(repository.forksCount)}</span>
            <span className="font-sans text-slate-400">forks</span>
          </span>

          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-slate-300">
            <AlertCircle className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>{numberFormatter.format(repository.openIssuesCount)}</span>
            <span className="font-sans text-slate-400">issues</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-400">
          {repository.language && (
            <>
              <span className="font-medium text-slate-200">{repository.language}</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
            </>
          )}

          {repository.licenseName && (
            <>
              <span>{repository.licenseName}</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
            </>
          )}

          <span className="tabular-nums">
            Atualizado em {formatUpdatedDate(repository.updatedAt)}
          </span>
        </div>
      </div>
    </article>
  );
}
