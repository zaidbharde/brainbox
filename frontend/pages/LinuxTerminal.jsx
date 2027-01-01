import { ArrowRight, BookOpen, ExternalLink, TerminalSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Badge from '../components/ui/Badge';
import { LINUX_TERMINAL_URL } from '../src/config';

export default function LinuxTerminal() {
  return (
    <div className="min-h-dvh bg-canvas text-foreground flex flex-col">
      <Header />
      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 bb-hero-glow bb-grid-bg"
      >
        <div className="bb-card w-full max-w-xl p-6 sm:p-8 shadow-panel text-left sm:text-center">
          <div className="mx-0 sm:mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-lime-400/30 bg-lime-500/15 text-lime-400">
            <TerminalSquare className="h-7 w-7" />
          </div>
          <div className="mt-4 flex sm:justify-center">
            <Badge tone="emerald" dot>
              Dedicated Shell Session
            </Badge>
          </div>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-foreground">
            BrainBox Linux Terminal
          </h1>
          <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-muted">
            Launch an interactive browser-based shell session powered by xterm.js with command history, quick reference, and guided Linux lessons.
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left text-xs text-muted">
            <div className="rounded-xl border border-border bg-elevated/60 p-3">
              <p className="font-semibold text-foreground flex items-center gap-1.5">
                <TerminalSquare className="h-3.5 w-3.5 text-lime-400" />
                Mobile Key Toolbar
              </p>
              <p className="mt-1">Quick Tab, Ctrl+C, Esc, Arrow keys, and Copy/Clear controls.</p>
            </div>
            <div className="rounded-xl border border-border bg-elevated/60 p-3">
              <p className="font-semibold text-foreground flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-sky-400" />
                Guided Learning Mode
              </p>
              <p className="mt-1">Built-in lessons and quick command cheatsheet inside the shell.</p>
            </div>
          </div>

          <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <a
              href={LINUX_TERMINAL_URL}
              target="_blank"
              rel="noreferrer"
              className="bb-btn-primary inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold"
            >
              Open Linux Terminal
              <ExternalLink className="h-4 w-4" />
            </a>
            <Link
              to="/"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-border-strong bg-elevated px-5 text-sm font-semibold text-foreground hover:bg-panel transition"
            >
              Back Home
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
