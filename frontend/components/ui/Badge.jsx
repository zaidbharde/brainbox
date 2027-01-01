const tones = {
  neutral: 'bg-elevated text-muted border-border',
  blue: 'bg-blue-500/12 text-blue-400 border-blue-400/25',
  cyan: 'bg-sky-500/12 text-sky-400 border-sky-400/25',
  purple: 'bg-purple-500/12 text-purple-400 border-purple-400/25',
  emerald: 'bg-emerald-500/12 text-emerald-400 border-emerald-400/25',
  amber: 'bg-amber-500/12 text-amber-400 border-amber-400/25',
  rose: 'bg-rose-500/12 text-rose-400 border-rose-400/25',
};

const dots = {
  neutral: 'bg-slate-400',
  blue: 'bg-blue-400',
  cyan: 'bg-sky-400',
  purple: 'bg-purple-400',
  emerald: 'bg-emerald-400',
  amber: 'bg-amber-400',
  rose: 'bg-rose-400',
};

export default function Badge({ tone = 'neutral', dot = false, pulse = false, className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${tones[tone] || tones.neutral} ${className}`}
    >
      {dot ? (
        <span
          className={`h-1.5 w-1.5 rounded-full ${dots[tone] || dots.neutral} ${pulse ? 'animate-pulse-soft' : ''}`}
        />
      ) : null}
      {children}
    </span>
  );
}
