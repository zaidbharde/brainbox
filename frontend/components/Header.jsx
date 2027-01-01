import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const studioUrl = import.meta.env.VITE_X86_STUDIO_URL || '/x86-studio/';
const androidBoxUrl = '/android-box/index.html';
const linuxTerminalUrl = import.meta.env.VITE_LINUX_TERMINAL_URL || 'https://brainbox-linux-terminal.onrender.com';

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Features', to: '/#features' },
  { label: 'Language Complier', to: '/start-coding' },
  { label: 'Android Box', to: androidBoxUrl, newTab: true },
  { label: 'Linux Terminal', to: linuxTerminalUrl, newTab: true },
  { label: 'Python IDLE', to: '/python-idle' },
  { label: 'SQL Lab', to: '/sql-lab' },
  { label: 'MATLAB Lab', to: '/octave' },
  { label: 'Turbo C++ Lab', to: '/turbo-c' },
  { label: 'x86 Studio', to: studioUrl },
];

export default function Header() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-[#070b12]/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <Link className="text-lg font-bold text-white font-sans sm:text-xl" to="/">
          Brain<span className="text-accent">Box</span>
        </Link>
        {/* Mobile hamburger - always visible on mobile, hidden on desktop */}
        <button
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/60 text-slate-300 transition hover:bg-[#132238] hover:text-white md:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
        {/* Desktop nav - always visible on lg+, hidden on md+ (mobile) */}
        <nav className="hidden items-center gap-1 md:flex md:gap-2 lg:gap-4">
          {navItems.map((item) => {
            const isActive = location.pathname === item.to;
            const isHash = item.to.includes('#');
            return (
              <a
                key={item.label}
                href={item.to}
                target={item.newTab ? '_blank' : undefined}
                rel={item.newTab ? 'noreferrer' : undefined}
                className={`rounded-lg px-2 py-1.5 text-xs font-medium transition lg:px-3 lg:py-2 lg:text-sm ${
                  isActive && !isHash
                    ? 'bg-[#132238] text-white'
                    : 'text-slate-300 hover:bg-[#132238] hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>
      {/* Mobile dropdown - fullscreen overlay, md:hidden = only on mobile */}
      {menuOpen && (
        <nav className="fixed inset-0 z-40 bg-[#070b12] border-t border-border/60 p-4 flex flex-col gap-4 md:hidden">
          {navItems.map((item) => {
            const isActive = location.pathname === item.to;
            const isHash = item.to.includes('#');
            return (
              <a
                key={item.label}
                href={item.to}
                target={item.newTab ? '_blank' : undefined}
                rel={item.newTab ? 'noreferrer' : undefined}
                onClick={() => setMenuOpen(false)}
                className={`block rounded-lg px-4 py-3 text-lg font-medium transition ${
                  isActive && !isHash ? 'bg-[#132238] text-white' : 'text-slate-300 hover:bg-[#132238] hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <button
            onClick={() => setMenuOpen(false)}
            className="mt-6 self-end text-slate-400 hover:text-white"
            aria-label="Close menu"
          >
            Close
          </button>
        </nav>
      )}
    </header>
  );
}
