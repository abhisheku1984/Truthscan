const ACTION_STYLES: Record<string, { label: string; cls: string }> = {
  ban: { label: 'Banned', cls: 'bg-status-ban/10 text-status-ban ring-1 ring-status-ban/25' },
  recall: { label: 'Recalled', cls: 'bg-status-recall/10 text-status-recall ring-1 ring-status-recall/25' },
  restriction: { label: 'Restricted', cls: 'bg-status-restriction/10 text-status-restriction ring-1 ring-status-restriction/25' },
  withdrawal: { label: 'Withdrawn', cls: 'bg-status-withdrawal/10 text-status-withdrawal ring-1 ring-status-withdrawal/25' },
  not_approved: { label: 'Not approved', cls: 'bg-status-notapproved/10 text-status-notapproved ring-1 ring-status-notapproved/25' },
  quality_alert: { label: 'Quality alert', cls: 'bg-status-quality/10 text-status-quality ring-1 ring-status-quality/25' },
  safety_warning: { label: 'Safety warning', cls: 'bg-status-safety/10 text-status-safety ring-1 ring-status-safety/25' },
  approval: { label: 'Approved (within limits)', cls: 'bg-status-approval/10 text-status-approval ring-1 ring-status-approval/25' },
  labelling_requirement: { label: 'Labelling rule', cls: 'bg-ink-900/8 text-ink-700 ring-1 ring-ink-900/10' },
  advisory: { label: 'Advisory', cls: 'bg-status-advisory/10 text-status-advisory ring-1 ring-status-advisory/25' },
};

const SCOPE_LABELS: Record<string, string> = {
  ingredient: 'Ingredient-level',
  product: 'Product-level',
  variant: 'Variant-level',
  batch: 'Batch-level',
  class_effect: 'Class / use-level',
};

const STATUS_STYLES: Record<string, string> = {
  active: 'bg-status-safety/10 text-status-safety',
  proposed: 'bg-status-proposed/10 text-status-proposed',
  superseded: 'bg-ink-900/8 text-ink-700',
  resolved: 'bg-status-resolved/10 text-status-resolved',
  stayed: 'bg-ink-900/8 text-ink-700',
};

export function ActionChip({ type }: { type: string }) {
  const s = ACTION_STYLES[type] ?? { label: type, cls: 'bg-ink-900/8 text-ink-700' };
  return <span className={`chip ${s.cls}`}>{s.label}</span>;
}

export function ScopeChip({ scope }: { scope: string }) {
  return (
    <span className="chip bg-ink-900/5 text-ink-600 ring-1 ring-ink-900/10">
      {SCOPE_LABELS[scope] ?? scope}
    </span>
  );
}

export function StatusChip({ status }: { status: string }) {
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  return <span className={`chip ${STATUS_STYLES[status] ?? 'bg-ink-900/8 text-ink-700'}`}>{label}</span>;
}

export function JurisdictionChip({ jurisdiction }: { jurisdiction: string }) {
  const isIndia = jurisdiction === 'IN';
  return (
    <span
      className={`chip ring-1 ${
        isIndia
          ? 'bg-saffron-50 text-saffron-700 ring-saffron-200'
          : 'bg-verify-50 text-verify-700 ring-verify-200'
      }`}
      title={isIndia ? 'India' : 'Outside India'}
    >
      {jurisdiction === 'GLOBAL' ? 'Global' : jurisdiction === 'EU' ? 'European Union' : jurisdiction}
    </span>
  );
}

export function VerificationChip({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    verified: { label: 'Verified', cls: 'bg-verify-100 text-verify-800 ring-1 ring-verify-200' },
    identity_verified: { label: 'Identity verified', cls: 'bg-verify-50 text-verify-700 ring-1 ring-verify-200' },
    needs_review: { label: 'Needs review', cls: 'bg-status-quality/10 text-status-quality ring-1 ring-status-quality/25' },
    unverified: { label: 'Unverified', cls: 'bg-ink-900/8 text-ink-600 ring-1 ring-ink-900/10' },
  };
  const s = map[status] ?? map.unverified;
  return <span className={`chip ${s.cls}`}>{s.label}</span>;
}
