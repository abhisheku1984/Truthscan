export function Logo({ size = 36, light = false }: { size?: number; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <rect x="4" y="4" width="56" height="56" rx="16" fill={light ? '#0F8A63' : '#0B211C'} />
        <path
          d="M20 24v-4h8M44 24v-4h-8M20 40v4h8M44 40v4h-8"
          stroke={light ? '#D7F2E5' : '#3FB886'}
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M23 32.5l6 6 12-13"
          stroke="#F26B1B"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      <span className={`font-display text-[1.35rem] font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink-900'}`}>
        Truth<span className={light ? 'text-verify-300' : 'text-verify-600'}>Scan</span>
      </span>
    </span>
  );
}
