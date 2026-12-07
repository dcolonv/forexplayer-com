export function PlayMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="7" fill="#1b1e24" />
      <path d="M12 9.2v13.6a1 1 0 0 0 1.52.85l11-6.8a1 1 0 0 0 0-1.7l-11-6.8A1 1 0 0 0 12 9.2Z" fill="#ffb224" />
      <rect x="6.5" y="9" width="2.6" height="14" rx="1.3" fill="#ffb224" opacity="0.55" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <PlayMark />
      <span translate="no" className="wide text-[1.02rem] font-extrabold leading-none text-ink">
        Forex Player
      </span>
    </span>
  );
}
