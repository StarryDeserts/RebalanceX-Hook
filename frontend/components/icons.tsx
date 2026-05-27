export function ArrowRight({ className = 'ic' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function ArrowRightReverse({ className = 'ic-sm' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" style={{ transform: 'rotate(180deg)' }}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function GitHub({ className = 'ic' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  );
}

export function Bolt({ className = 'ic-sm' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
    </svg>
  );
}

export function Check({ className = 'ic-sm' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function ExternalLink({ className = 'ic-sm' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  );
}

export function Copy({ className = 'ic-sm' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </svg>
  );
}

export function Clock({ className = 'ic-sm' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" style={{ color: 'var(--text-2)' }}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}

export function Refresh({ className = 'ic-sm' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" style={{ color: 'var(--success)' }}>
      <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  );
}

export function Info({ className = 'ic-sm' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  );
}

export function Lines({ className = 'ic-sm' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" style={{ color: 'var(--accent-2)' }}>
      <path d="M3 12h18M3 6h18M3 18h18" />
    </svg>
  );
}

export function Spinner({ className = 'ic-sm' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" style={{ width: 11, height: 11 }}>
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
    </svg>
  );
}
