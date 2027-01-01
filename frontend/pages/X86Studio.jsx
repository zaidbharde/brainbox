import { useEffect, useState } from 'react';
import { Cpu, ExternalLink } from 'lucide-react';
import { STUDIO_URL } from '../src/config';

export function withEngine(url, search) {
  const engine = new URLSearchParams(search).get('engine');
  if (engine !== 'v2') {
    return url;
  }
  return `${url}${url.includes('?') ? '&' : '?'}engine=v2`;
}

export default function X86Studio() {
  const [target, setTarget] = useState(STUDIO_URL);

  useEffect(() => {
    const next = withEngine(STUDIO_URL, window.location.search);
    setTarget(next);
    window.location.replace(next);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-4 text-foreground bb-hero-glow">
      <div className="bb-card w-full max-w-sm p-6 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/15 text-purple-400">
          <Cpu className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-display text-lg font-bold text-foreground">Opening x86 Studio...</h1>
          <p className="mt-1 text-xs text-muted">If you are not redirected automatically, tap below.</p>
        </div>
        <a
          href={target}
          className="bb-btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold"
        >
          Open x86 Studio
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}
