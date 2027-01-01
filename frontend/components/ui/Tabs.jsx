export default function Tabs({ tabs = [], active, onChange, className = '', size = 'sm' }) {
  return (
    <div
      role="tablist"
      className={`flex min-w-0 items-center gap-0.5 sm:gap-1 overflow-x-auto no-scrollbar ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = active === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 rounded-lg font-medium transition ${
              size === 'xs'
                ? 'min-h-[34px] px-2 sm:px-2.5 text-[11px] sm:text-xs'
                : 'min-h-[38px] px-2.5 sm:px-3 text-xs sm:text-sm'
            } ${
              isActive
                ? 'bg-sky-500/15 text-sky-400 border border-sky-400/30'
                : 'text-muted border border-transparent hover:text-foreground hover:bg-elevated'
            }`}
          >
            {Icon ? <Icon className={`${size === 'xs' ? 'hidden sm:block h-3.5 w-3.5' : 'h-3.5 w-3.5'} shrink-0`} /> : null}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && tab.count > 0 ? (
              <span
                className={`inline-flex min-w-[16px] h-[16px] items-center justify-center rounded-full px-1 text-[10px] font-semibold ${
                  tab.countTone === 'error'
                    ? 'bg-rose-500/25 text-rose-300'
                    : isActive
                      ? 'bg-sky-400/25 text-sky-300'
                      : 'bg-elevated text-muted'
                }`}
              >
                {tab.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
