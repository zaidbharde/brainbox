import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Moon, MoreVertical, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../src/context/ThemeContext';
import Badge from './Badge';

export default function ToolTopbar({
  title,
  subtitle,
  icon: Icon,
  iconClassName = 'text-sky-400',
  status,
  statusTone = 'emerald',
  statusPulse = false,
  leftSlot,
  primaryAction,
  desktopActions,
  menuItems = [],
  backTo = '/',
}) {
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="relative z-40 shrink-0 border-b border-border bg-surface/95 backdrop-blur-md pt-safe">
      <div className="flex h-14 items-center justify-between gap-2 px-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          <Link
            to={backTo}
            className="inline-flex h-10 w-10 sm:h-9 sm:w-auto sm:px-2.5 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-transparent text-muted hover:border-border hover:bg-elevated hover:text-foreground transition"
            aria-label="Back to BrainBox home"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline text-xs font-medium">Back</span>
          </Link>

          <div className="hidden sm:block h-5 w-px bg-border shrink-0" />

          <div className="flex min-w-0 items-center gap-2">
            {Icon ? (
              <div className="hidden xs:flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-elevated">
                <Icon className={`h-4 w-4 ${iconClassName}`} />
              </div>
            ) : null}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate font-display text-sm sm:text-base font-semibold text-foreground leading-tight">
                  {title}
                </h1>
                {status ? (
                  <Badge tone={statusTone} dot pulse={statusPulse} className="hidden md:inline-flex">
                    {status}
                  </Badge>
                ) : null}
              </div>
              {subtitle ? (
                <p className="hidden lg:block truncate text-[11px] text-muted leading-tight">{subtitle}</p>
              ) : null}
            </div>
          </div>

          {leftSlot ? <div className="hidden sm:flex items-center gap-2 ml-1">{leftSlot}</div> : null}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="hidden lg:flex items-center gap-1.5">{desktopActions}</div>

          {primaryAction ? <div className="flex items-center">{primaryAction}</div> : null}

          <button
            type="button"
            onClick={toggleTheme}
            className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-elevated text-muted hover:text-foreground hover:border-border-strong transition"
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Light theme' : 'Dark theme'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {menuItems.length > 0 ? (
            <div className="relative lg:hidden" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-elevated text-foreground hover:border-border-strong transition"
                aria-label="More actions"
                aria-expanded={menuOpen}
              >
                <MoreVertical className="h-4 w-4" />
              </button>

              {menuOpen ? (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border-strong bg-surface p-1.5 shadow-panel animate-fade-in z-50">
                  {status ? (
                    <div className="flex items-center justify-between px-2.5 py-2 mb-1 border-b border-border text-xs text-muted">
                      <span>Status</span>
                      <Badge tone={statusTone} dot pulse={statusPulse}>
                        {status}
                      </Badge>
                    </div>
                  ) : null}
                  {menuItems.map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        disabled={item.disabled}
                        onClick={() => {
                          setMenuOpen(false);
                          item.onClick?.();
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition disabled:opacity-45 ${
                          item.danger
                            ? 'text-rose-400 hover:bg-rose-500/10'
                            : 'text-foreground hover:bg-elevated'
                        }`}
                      >
                        {ItemIcon ? <ItemIcon className="h-4 w-4 shrink-0 opacity-80" /> : null}
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                  <div className="my-1 h-px bg-border sm:hidden" />
                  <button
                    type="button"
                    onClick={() => {
                      toggleTheme();
                      setMenuOpen(false);
                    }}
                    className="flex sm:hidden w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-foreground hover:bg-elevated transition"
                  >
                    {isDark ? <Sun className="h-4 w-4 shrink-0 opacity-80" /> : <Moon className="h-4 w-4 shrink-0 opacity-80" />}
                    <span>{isDark ? 'Light theme' : 'Dark theme'}</span>
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
