import { ExternalLink, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Badge from '../components/ui/Badge';
import { ANDROID_BOX_URL } from '../src/config';

export default function AndroidLab() {
  return (
    <div className="min-h-dvh bg-canvas text-foreground flex flex-col">
      <Header />
      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 bb-hero-glow bb-grid-bg"
      >
        <div className="bb-card w-full max-w-xl p-6 sm:p-8 shadow-panel text-left sm:text-center">
          <div className="mx-0 sm:mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-400">
            <Smartphone className="h-7 w-7" />
          </div>
          <div className="mt-4 flex sm:justify-center">
            <Badge tone="emerald" dot>
              Gradle Build Backend
            </Badge>
          </div>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-foreground">
            Android Box IDE
          </h1>
          <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-muted">
            Full browser Android IDE with mobile-first file drawer, editor, real Gradle sync, Build APK streaming, Logcat, Problems, and Terminal panels.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <a
              href={ANDROID_BOX_URL}
              className="bb-btn-primary inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold"
            >
              Launch Android Box
              <ExternalLink className="h-4 w-4" />
            </a>
            <Link
              to="/"
              className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-border-strong bg-elevated px-5 text-sm font-semibold text-foreground hover:bg-panel transition"
            >
              Back Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
