import { useEffect, useState } from 'react';
import { ArrowRight, ExternalLink, Menu, Moon, Sun, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../src/context/ThemeContext';
import { GITHUB_URL } from '../src/config';
import { TOOLS } from '../src/data/platformData';

const primaryLinks = [
  { label: 'Home', href: '/' },
  { label: 'Explore Tools', href: '/#tools' },
  { label: 'Features', href: '/#features' },
  { label: 'Documentation', href: '/#how-it-works' },
  { label: 'About', href: '/#why-brainbox' },
];

export default function Header() {
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled((window.scrollY || 0) > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const handleHashClick = (event, href) => {
    setMenuOpen(false);
    if (href.startsWith('/#') && location.pathname === '/') {
      const targetId = href.slice(2);
      const element = document.getElementById(targetId);
      if (element) {
        event.preventDefault();
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-colors duration-200 pt-safe ${
        scrolled
          ? 'border-b border-border bg-surface/90 backdrop-blur-md shadow-sm'
          : 'border-b border-border/50 bg-canvas/75 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="inline-flex shrink-0 items-center gap-2.5 group"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 via-blue-500 to-purple-500 shadow-glow text-sm font-bold text-white font-mono">
            B
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-foreground">
            Brain<span className="bg-gradient-to-r from-sky-400 to-purple-400 bg-clip-text text-transparent">Box</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
          {primaryLinks.map((item) => {
            const isActive =
              item.href === '/'
                ? location.pathname === '/' && !location.hash
                : location.pathname === item.href;
            const isHash = item.href.includes('#');
            if (!isHash) {
              return (
                <Link
                  key={item.label}
                  to={item.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-elevated text-foreground'
                      : 'text-muted hover:bg-elevated/70 hover:text-foreground'
                  }`}
                >
                  {item.label}
                </Link>
              );
            }
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={(event) => handleHashClick(event, item.href)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:bg-elevated/70 hover:text-foreground"
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Desktop actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-elevated/80 text-muted hover:border-border-strong hover:text-foreground transition"
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link
            to="/start-coding"
            className="bb-btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-sm font-semibold"
          >
            Get Started
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Mobile actions */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-elevated/80 text-muted hover:text-foreground transition"
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-elevated/80 text-foreground transition hover:border-border-strong"
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile slide-out drawer */}
      {menuOpen ? (
        <div className="fixed inset-0 z-[90] lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="absolute inset-0 bg-black/65 backdrop-blur-sm animate-fade-in"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="absolute right-0 top-0 bottom-0 flex w-[min(320px,88vw)] flex-col border-l border-border-strong bg-surface shadow-panel animate-slide-in-right pt-safe pb-safe">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
              <span className="font-display text-base font-bold text-foreground">
                Brain<span className="text-sky-400">Box</span>
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-elevated text-foreground"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
              <div className="space-y-1">
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-subtle">
                  Navigate
                </p>
                {primaryLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(event) => handleHashClick(event, item.href)}
                    className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-foreground hover:bg-elevated transition"
                  >
                    {item.label}
                  </a>
                ))}
              </div>

              <div className="space-y-1">
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-subtle">
                  Environments
                </p>
                {TOOLS.map((tool) => {
                  const Icon = tool.icon;
                  if (tool.external) {
                    return (
                      <a
                        key={tool.id}
                        href={tool.to}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => setMenuOpen(false)}
                        className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm font-medium text-muted hover:bg-elevated hover:text-foreground transition"
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon className="h-4 w-4 shrink-0 text-sky-400" />
                          <span className="truncate">{tool.name}</span>
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-60" />
                      </a>
                    );
                  }
                  if (tool.hardNav) {
                    return (
                      <a
                        key={tool.id}
                        href={tool.to}
                        onClick={() => setMenuOpen(false)}
                        className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-muted hover:bg-elevated hover:text-foreground transition"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-purple-400" />
                        <span className="truncate">{tool.name}</span>
                      </a>
                    );
                  }
                  return (
                    <Link
                      key={tool.id}
                      to={tool.to}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-muted hover:bg-elevated hover:text-foreground transition"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-sky-400" />
                      <span className="truncate">{tool.name}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="border-t border-border pt-3">
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm font-medium text-muted hover:bg-elevated hover:text-foreground transition"
                >
                  <span>GitHub Repository</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                </a>
              </div>
            </div>

            <div className="shrink-0 border-t border-border p-3">
              <Link
                to="/start-coding"
                onClick={() => setMenuOpen(false)}
                className="bb-btn-primary flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      ) : null}
    </header>
  );
}
