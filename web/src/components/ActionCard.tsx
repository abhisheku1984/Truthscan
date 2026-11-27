import { ExternalLink, FileText, Link2, ShieldAlert } from 'lucide-react';
import { ActionChip, JurisdictionChip, ScopeChip, StatusChip } from './Chips';
import type { ShapedAction } from '../lib/api';

export function ActionCard({ action, showScopeNote = true }: { action: ShapedAction; showScopeNote?: boolean }) {
  return (
    <article className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-5 py-3.5">
        <ActionChip type={action.action_type} />
        <JurisdictionChip jurisdiction={action.jurisdiction} />
        <ScopeChip scope={action.scope_level} />
        {action.status !== 'active' && <StatusChip status={action.status} />}
        <span className="ml-auto text-xs font-medium text-ink-600">{action.regulator}</span>
      </div>

      <div className="px-5 py-5">
        <h3 className="font-display text-[1.05rem] font-bold leading-snug text-ink-900">{action.title}</h3>
        <p className="prose-ts mt-2">{action.summary}</p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-600">
          {action.published_date && (
            <span>
              <strong className="font-semibold text-ink-800">Published:</strong> {action.published_date}
            </span>
          )}
          {action.effective_date && action.effective_date !== action.published_date && (
            <span>
              <strong className="font-semibold text-ink-800">Effective:</strong> {action.effective_date}
            </span>
          )}
          {action.event_group && (
            <span className="rounded-full bg-ink-900/5 px-2 py-0.5" title="Notices sharing this group describe one underlying event and are never counted twice.">
              Event group: {action.event_group}
            </span>
          )}
        </div>

        {action.evidence.length > 0 && (
          <div className="mt-4 space-y-2.5">
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-600">
              <ShieldAlert className="h-3.5 w-3.5" /> Evidence for this claim
            </h4>
            {action.evidence.map((e) => (
              <div key={e.id} className="rounded-xl border border-line bg-surface px-4 py-3">
                <p className="text-[13px] leading-relaxed text-ink-800">{e.claim_text}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-600">
                  <span className="rounded-full bg-verify-50 px-2 py-0.5 font-semibold text-verify-700">
                    {e.evidence_strength} evidence
                  </span>
                  <a href={e.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 link-ts">
                    {e.source_code} · source <ExternalLink className="h-3 w-3" />
                  </a>
                  {e.notes && <span className="italic">Note: {e.notes}</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-surface-sunken px-4 py-3 text-xs">
          <span className="flex items-center gap-1.5 font-semibold text-ink-800">
            <Link2 className="h-3.5 w-3.5" /> Source
          </span>
          <a href={action.source.url} target="_blank" rel="noreferrer" className="link-ts inline-flex items-center gap-1">
            {action.source.title} <ExternalLink className="h-3 w-3" />
          </a>
          {action.source.document && (
            <a
              href={action.source.document.url ?? action.source.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-ink-600 hover:text-verify-700 transition"
            >
              <FileText className="h-3.5 w-3.5" /> {action.source.document.title}
            </a>
          )}
        </div>

        {showScopeNote && action.scope_level === 'class_effect' && (
          <p className="mt-3 rounded-xl border border-saffron-200 bg-saffron-50 px-4 py-2.5 text-xs leading-relaxed text-saffron-800">
            <strong>Scope note:</strong> this action applies at the level of an ingredient or a class of use — not automatically to
            every product that contains the molecule. Read the summary carefully for what is and is not affected.
          </p>
        )}
      </div>
    </article>
  );
}
