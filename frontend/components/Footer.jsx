import { ExternalLink, Github } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GITHUB_URL } from '../src/config';
import { TOOLS } from '../src/data/platformData';

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface/80">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 via-blue-500 to-purple-500 font-mono text-sm font-bold text-white">
                B
              </span>
              <span className="font-display text-lg font-bold text-foreground">
                Brain<span className="text-sky-400">Box</span>
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              A browser-based developer platform for compiling, executing, debugging, and learning across multiple languages and environments.
            </p>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-border bg-elevated px-3 text-xs font-medium text-foreground hover:border-border-strong transition"
            >
              <Github className="h-3.5 w-3.5" />
              View on GitHub
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle">Coding Labs</h3>
            <ul className="mt-3 space-y-2">
              {TOOLS.slice(0, 4).map((tool) => (
                <li key={tool.id}>
                  {tool.external || tool.hardNav ? (
                    <a
                      href={tool.to}
                      target={tool.external ? '_blank' : undefined}
                      rel={tool.external ? 'noreferrer' : undefined}
                      className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition"
                    >
                      {tool.name}
                    </a>
                  ) : (
                    <Link to={tool.to} className="text-sm text-muted hover:text-foreground transition">
                      {tool.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle">More Tools</h3>
            <ul className="mt-3 space-y-2">
              {TOOLS.slice(4).map((tool) => (
                <li key={tool.id}>
                  <Link to={tool.to} className="text-sm text-muted hover:text-foreground transition">
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle">Platform</h3>
            <ul className="mt-3 space-y-2">
              <li>
                <a href="/#tools" className="text-sm text-muted hover:text-foreground transition">
                  Explore Tools
                </a>
              </li>
              <li>
                <a href="/#features" className="text-sm text-muted hover:text-foreground transition">
                  Features
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="text-sm text-muted hover:text-foreground transition">
                  How It Works
                </a>
              </li>
              <li>
                <a href="/#languages" className="text-sm text-muted hover:text-foreground transition">
                  Supported Languages
                </a>
              </li>
              <li>
                <a href="/#faq" className="text-sm text-muted hover:text-foreground transition">
                  FAQ
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} BrainBox. Built for developers and engineering learners.</p>
          <p className="font-mono">8 environments · Zero local setup</p>
        </div>
      </div>
    </footer>
  );
}
