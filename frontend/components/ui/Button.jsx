import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bb-btn-primary border border-sky-400/25',
  secondary:
    'bg-elevated text-foreground border border-border hover:border-border-strong hover:bg-panel',
  outline:
    'bg-transparent text-foreground border border-border hover:border-sky-400/50 hover:text-sky-400',
  ghost:
    'bg-transparent text-muted border border-transparent hover:bg-elevated hover:text-foreground',
  success:
    'bg-emerald-500/15 text-emerald-300 border border-emerald-400/35 hover:bg-emerald-500/25',
  danger:
    'bg-rose-500/15 text-rose-300 border border-rose-400/35 hover:bg-rose-500/25',
  accent:
    'bg-sky-500/15 text-sky-300 border border-sky-400/35 hover:bg-sky-500/25',
};

const sizes = {
  xs: 'min-h-[32px] px-2.5 py-1 text-xs gap-1.5 rounded-lg',
  sm: 'min-h-[36px] px-3 py-1.5 text-xs sm:text-sm gap-1.5 rounded-lg',
  md: 'min-h-[42px] px-4 py-2 text-sm gap-2 rounded-xl',
  lg: 'min-h-[46px] px-5 py-2.5 text-sm sm:text-base gap-2 rounded-xl',
  icon: 'h-9 w-9 min-h-[36px] min-w-[36px] p-0 justify-center rounded-lg',
  'icon-touch': 'h-11 w-11 min-h-[44px] min-w-[44px] p-0 justify-center rounded-xl',
};

const Button = forwardRef(function Button(
  {
    variant = 'secondary',
    size = 'sm',
    loading = false,
    disabled = false,
    className = '',
    children,
    type = 'button',
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium whitespace-nowrap select-none transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant] || variants.secondary} ${sizes[size] || sizes.sm} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin shrink-0" /> : null}
      {children}
    </button>
  );
});

export default Button;
