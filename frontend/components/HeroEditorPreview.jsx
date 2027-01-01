import { useEffect, useState } from 'react';
import { CheckCircle2, Play, Terminal } from 'lucide-react';

const SNIPPETS = [
  {
    id: 'python',
    tab: 'main.py',
    lang: 'Python 3',
    badge: 'text-amber-300',
    lines: [
      { n: 1, code: 'def fibonacci(n):', tone: 'text-purple-300' },
      { n: 2, code: '    a, b = 0, 1', tone: 'text-slate-200' },
      { n: 3, code: '    for _ in range(n):', tone: 'text-sky-300' },
      { n: 4, code: '        yield a', tone: 'text-purple-300' },
      { n: 5, code: '        a, b = b, a + b', tone: 'text-slate-200' },
      { n: 6, code: '', tone: 'text-slate-500' },
      { n: 7, code: 'print(list(fibonacci(8)))', tone: 'text-emerald-300' },
    ],
    cmd: 'python3 main.py',
    output: '[0, 1, 1, 2, 3, 5, 8, 13]',
    meta: 'Exited with status 0 · 42 ms',
  },
  {
    id: 'cpp',
    tab: 'hello.cpp',
    lang: 'C++',
    badge: 'text-sky-300',
    lines: [
      { n: 1, code: '#include <iostream>', tone: 'text-purple-300' },
      { n: 2, code: '#include <vector>', tone: 'text-purple-300' },
      { n: 3, code: '', tone: 'text-slate-500' },
      { n: 4, code: 'int main() {', tone: 'text-sky-300' },
      { n: 5, code: '  std::vector<int> v = {2, 4, 8};', tone: 'text-slate-200' },
      { n: 6, code: '  std::cout << "BrainBox ready\\n";', tone: 'text-emerald-300' },
      { n: 7, code: '  return 0;', tone: 'text-purple-300' },
      { n: 8, code: '}', tone: 'text-sky-300' },
    ],
    cmd: 'g++ hello.cpp -o hello && ./hello',
    output: 'BrainBox ready',
    meta: 'Compiled & executed · 118 ms',
  },
  {
    id: 'sql',
    tab: 'query.sql',
    lang: 'SQLite',
    badge: 'text-cyan-300',
    lines: [
      { n: 1, code: 'SELECT name, semester', tone: 'text-sky-300' },
      { n: 2, code: 'FROM students', tone: 'text-purple-300' },
      { n: 3, code: 'WHERE semester >= 3', tone: 'text-slate-200' },
      { n: 4, code: 'ORDER BY semester ASC;', tone: 'text-emerald-300' },
    ],
    cmd: 'sqlite> RUN query.sql',
    output: 'name   | semester\nAarav  | 3\nMaya   | 5',
    meta: '2 rows returned · 4 ms',
  },
  {
    id: 'asm',
    tab: 'sum.asm',
    lang: '8086 ASM',
    badge: 'text-purple-300',
    lines: [
      { n: 1, code: 'MOV AX, 05h', tone: 'text-sky-300' },
      { n: 2, code: 'MOV BX, 07h', tone: 'text-sky-300' },
      { n: 3, code: 'ADD AX, BX', tone: 'text-purple-300' },
      { n: 4, code: 'OUT AX', tone: 'text-emerald-300' },
      { n: 5, code: 'HLT', tone: 'text-amber-300' },
    ],
    cmd: 'x86-studio> run sum.asm',
    output: 'OUT: 12   | AX=000Ch BX=0007h ZF=0',
    meta: '5 cycles · CPU Halted',
  },
];

export default function HeroEditorPreview() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showOutput, setShowOutput] = useState(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const timer = window.setInterval(() => {
      setShowOutput(false);
      window.setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % SNIPPETS.length);
        setShowOutput(true);
      }, 200);
    }, 4500);

    return () => window.clearInterval(timer);
  }, []);

  const snippet = SNIPPETS[activeIndex];

  return (
    <div className="relative mx-auto w-full max-w-xl min-w-0">
      {/* Subtle outer aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 sm:-inset-4 rounded-3xl bg-gradient-to-tr from-sky-500/20 via-blue-500/10 to-purple-500/20 blur-2xl"
      />

      <div className="relative w-full overflow-hidden rounded-2xl border border-border-strong bg-[#070d19] shadow-panel text-left">
        {/* Window top bar */}
        <div className="flex items-center justify-between gap-1.5 border-b border-white/10 bg-[#0c1425] px-2.5 sm:px-3 py-2">
          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </div>

          <div className="flex min-w-0 flex-1 sm:flex-initial items-center gap-1 overflow-x-auto no-scrollbar">
            {SNIPPETS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveIndex(index);
                  setShowOutput(true);
                }}
                className={`rounded-md px-1.5 sm:px-2 py-1 font-mono text-[10px] sm:text-[11px] whitespace-nowrap shrink-0 transition ${
                  index === activeIndex
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                    : 'text-slate-400 border border-transparent hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                {item.tab}
              </button>
            ))}
          </div>

          <span className="hidden sm:inline-flex items-center gap-1 rounded-md bg-emerald-500/15 border border-emerald-400/25 px-2 py-0.5 text-[10px] font-medium text-emerald-300 shrink-0">
            <Play className="h-2.5 w-2.5 fill-current" />
            Run
          </span>
        </div>

        {/* Code surface */}
        <div className="min-h-[208px] px-3 py-4 sm:px-4 font-mono text-[12px] sm:text-[13px] leading-6 overflow-x-auto">
          {snippet.lines.map((line) => (
            <div key={`${snippet.id}-${line.n}`} className="flex gap-4 whitespace-pre">
              <span className="w-4 shrink-0 select-none text-right text-slate-600">{line.n}</span>
              <span className={line.tone}>{line.code || ' '}</span>
            </div>
          ))}
        </div>

        {/* Terminal output preview */}
        <div className="border-t border-white/10 bg-[#040812] px-3.5 py-3 font-mono text-[11px] sm:text-xs">
          <div className="flex items-center justify-between gap-2 text-slate-400">
            <span className="inline-flex items-center gap-1.5 truncate">
              <Terminal className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              <span className="truncate">{snippet.cmd}</span>
            </span>
            <span className={`shrink-0 text-[10px] font-semibold ${snippet.badge}`}>{snippet.lang}</span>
          </div>
          <div
            className={`mt-2 min-h-[40px] transition-opacity duration-200 ${
              showOutput ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <pre className="whitespace-pre-wrap text-emerald-300 leading-relaxed">{snippet.output}</pre>
            <p className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-slate-500">
              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
              {snippet.meta}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
