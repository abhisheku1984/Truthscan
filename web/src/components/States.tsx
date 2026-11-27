import type { ReactNode } from 'react';
import { AlertTriangle, Inbox, Loader2, ShieldCheck, SearchX } from 'lucide-react';

export function LoadingState({ label = 'Loading verified data…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-ink-600">
      <Loader2 className="h-8 w-8 animate-spin text-verify-600" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function EmptyState({ title, hint, icon }: { title: string; hint?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-sunken text-ink-600">
        {icon ?? <Inbox className="h-6 w-6" />}
      </div>
      <h3 className="font-display text-lg font-bold">{title}</h3>
      {hint ? <div className="prose-ts max-w-md">{hint}</div> : null}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card flex flex-col items-center gap-3 border-status-safety/25 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-status-safety/10 text-status-safety">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="font-display text-lg font-bold">Something went wrong</h3>
      <p className="prose-ts max-w-md">{message}</p>
      {onRetry ? (
        <button className="btn-ghost px-5 py-2 text-sm" onClick={onRetry}>
          Try again
        </button>
      ) : null}
    </div>
  );
}

export function InsufficientInfo({ date = '2026-11-27' }: { date?: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface-sunken px-5 py-4">
      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-verify-600" />
      <div>
        <p className="font-semibold text-ink-900">Insufficient verified information is available to make this assessment.</p>
        <p className="prose-ts mt-1">
          As of {date}, our sources contain no verified finding on this point. This is <strong>not</strong> proof of safety —
          it means the review has not found evidence either way.
        </p>
      </div>
    </div>
  );
}

export function NotFoundState({ query }: { query: string }) {
  return (
    <EmptyState
      icon={<SearchX className="h-6 w-6" />}
      title="No verified match"
      hint={
        <>
          Nothing in the verified database matches “{query}”. This does <strong>not</strong> mean the product is unsafe or fake —
          our coverage is intentionally limited to records we can verify. Try a brand name, or check the coverage page to see what is included.
        </>
      }
    />
  );
}
