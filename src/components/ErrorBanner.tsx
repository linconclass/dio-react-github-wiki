import { AlertCircle, AlertTriangle, X } from 'lucide-react';
import type { WikiErrorState } from '../types/repository';

interface ErrorBannerProps {
  error: WikiErrorState | null;
  onDismiss: () => void;
}

export function ErrorBanner({ error, onDismiss }: ErrorBannerProps) {
  if (!error) return null;

  const isWarning = error.severity === 'warning';

  return (
    <div
      role={isWarning ? 'status' : 'alert'}
      aria-live={isWarning ? 'polite' : 'assertive'}
      className={`mt-5 flex items-start justify-between gap-4 rounded-lg border px-4 py-3.5 text-sm ${
        isWarning
          ? 'border-amber-500/35 bg-amber-950/30 text-amber-100'
          : 'border-red-500/35 bg-red-950/30 text-red-100'
      }`}
    >
      <div className="flex items-start gap-3">
        {isWarning ? (
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
            aria-hidden="true"
          />
        ) : (
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
            aria-hidden="true"
          />
        )}

        <div className="space-y-1">
          <p className="font-semibold text-slate-100">{error.title}</p>
          <p className={isWarning ? 'text-amber-100/90' : 'text-red-100/90'}>
            {error.message}
          </p>
          {error.suggestion && (
            <p className={isWarning ? 'text-xs text-amber-200/75' : 'text-xs text-red-200/75'}>
              {error.suggestion}
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Fechar mensagem de aviso"
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
          isWarning
            ? 'text-amber-300 hover:bg-amber-900/40 hover:text-amber-100'
            : 'text-red-300 hover:bg-red-900/40 hover:text-red-100'
        }`}
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
