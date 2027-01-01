import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ExternalLink,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import HeroEditorPreview from '../components/HeroEditorPreview';
import Badge from '../components/ui/Badge';
import {
  FAQ_ITEMS,
  HOW_IT_WORKS,
  PLATFORM_FEATURES,
  SUPPORTED_LANGUAGES,
  TOOLS,
  WHY_CHOOSE,
} from '../src/data/platformData';

export default function Landing() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-dvh bg-canvas text-foreground flex flex-col">
      <Header />

      <main id="main-content" className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-x-clip border-b border-border/70 bb-hero-glow bb-grid-bg">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:py-24">
            <div className="min-w-0 w-full text-left animate-fade-in">
              <Badge tone="cyan" dot pulse className="mb-5">
                8 Coding Environments · Browser-Based
              </Badge>

              <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] leading-[1.1]">
                One Platform.{' '}
                <span className="bg-gradient-to-r from-sky-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Every Language.
                </span>{' '}
                Infinite Possibilities.
              </h1>

              <p className="mt-5 max-w-xl text-sm sm:text-base lg:text-lg leading-relaxed text-muted">
                Write, compile, execute and experiment with multiple programming languages and development environments — all in one place.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/start-coding"
                  className="bb-btn-primary inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-6 text-sm sm:text-base font-semibold"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#tools"
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface/80 px-6 text-sm sm:text-base font-semibold text-foreground transition hover:border-sky-400/50 hover:bg-elevated"
                >
                  <Terminal className="h-4 w-4 text-sky-400" />
                  Explore Tools
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-subtle">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                  No local setup required
                </span>
                <span>Monaco Editor</span>
                <span>Dark & Light Theme</span>
                <span>Mobile-First UX</span>
              </div>
            </div>

            <div className="min-w-0 w-full animate-slide-up">
              <HeroEditorPreview />
            </div>
          </div>
        </section>

        {/* TOOLS SECTION */}
        <section id="tools" className="scroll-mt-20 border-b border-border/70">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
                  Developer Workspaces
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                  Every lab you need, ready in seconds
                </h2>
                <p className="mt-2 text-sm sm:text-base text-muted">
                  Launch a dedicated browser environment for systems programming, mobile builds, SQL, scientific plots, or everyday coding.
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TOOLS.map((tool) => {
                const Icon = tool.icon;
                const actionProps = tool.external
                  ? { as: 'a', href: tool.to, target: '_blank', rel: 'noreferrer' }
                  : tool.hardNav
                    ? { as: 'a', href: tool.to }
                    : { as: Link, to: tool.to };

                const CardButton = actionProps.as;
                const buttonProps = { ...actionProps };
                delete buttonProps.as;

                return (
                  <article
                    key={tool.id}
                    className={`bb-card group flex flex-col p-5 hover:-translate-y-0.5 hover:shadow-card ${tool.glow}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${tool.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <Badge tone="neutral">{tool.badge}</Badge>
                    </div>

                    <h3 className="mt-4 font-display text-base font-semibold text-foreground leading-snug">
                      {tool.name}
                    </h3>
                    <p className="mt-2 flex-1 text-xs sm:text-sm leading-relaxed text-muted">
                      {tool.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {tool.capabilities.map((cap) => (
                        <span
                          key={cap}
                          className="rounded-md border border-border bg-elevated/80 px-2 py-0.5 font-mono text-[10px] font-medium text-muted"
                        >
                          {cap}
                        </span>
                      ))}
                    </div>

                    <CardButton
                      {...buttonProps}
                      className="mt-5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-border-strong bg-elevated/70 px-3 text-xs sm:text-sm font-semibold text-foreground transition group-hover:border-sky-400/50 group-hover:bg-sky-500/15 group-hover:text-sky-300"
                    >
                      Open Tool
                      {tool.external ? (
                        <ExternalLink className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      )}
                    </CardButton>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* PLATFORM FEATURES */}
        <section id="features" className="scroll-mt-20 border-b border-border/70 bg-surface/40">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-purple-400">
                Platform Features
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                Built around real developer workflows
              </h2>
              <p className="mt-2 text-sm sm:text-base text-muted">
                Every capability advertised here is wired directly to the working runtimes, APIs, and emulators inside BrainBox.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PLATFORM_FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article key={feature.title} className="bb-card p-5">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-base font-semibold text-foreground">
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{feature.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="scroll-mt-20 border-b border-border/70">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
                Quick Start
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                How BrainBox works
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
              {HOW_IT_WORKS.map((item) => (
                <div key={item.step} className="bb-card relative p-6">
                  <span className="font-mono text-xs font-semibold tracking-widest text-sky-400">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WHY CHOOSE BRAINBOX */}
        <section id="why-brainbox" className="scroll-mt-20 border-b border-border/70 bg-surface/40">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-purple-400">
                  Why Choose BrainBox
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                  Designed for focus across desktop and mobile
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-muted">
                  Instead of juggling five separate local toolchains and cramped mobile web views, BrainBox gives students and developers one cohesive workspace engineered for every screen size.
                </p>
              </div>

              <div className="grid gap-4">
                {WHY_CHOOSE.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="bb-card flex gap-4 p-5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-400/25 bg-purple-500/10 text-purple-400">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-semibold text-foreground">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{item.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SUPPORTED LANGUAGES */}
        <section id="languages" className="scroll-mt-20 border-b border-border/70">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
                Supported Stack
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                Languages & runtimes in one hub
              </h2>
            </div>

            <div className="mt-8 flex flex-wrap gap-2.5">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <div
                  key={lang.name}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium ${lang.color}`}
                >
                  <span>{lang.name}</span>
                  <span className="rounded-md bg-black/20 px-1.5 py-0.5 font-mono text-[10px] opacity-85">
                    {lang.group}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 border-b border-border/70 bg-surface/40">
          <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-purple-400">FAQ</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Frequently asked questions
              </h2>
            </div>

            <div className="mt-8 space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="bb-card overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex min-h-[54px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-sm sm:text-base font-semibold text-foreground hover:bg-elevated/50 transition"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-sky-400' : ''
                        }`}
                      />
                    </button>
                    {isOpen ? (
                      <div className="border-t border-border px-5 py-4 text-sm leading-relaxed text-muted">
                        {item.a}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="bb-hero-glow">
          <div className="mx-auto max-w-5xl px-4 py-14 text-center sm:px-6 sm:py-20">
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              Ready to start building?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-muted">
              Jump straight into the Universal Language Compiler or pick any specialized lab from your phone or desktop.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/start-coding"
                className="bb-btn-primary inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-7 text-sm sm:text-base font-semibold"
              >
                Launch Compiler IDE
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#tools"
                className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center rounded-xl border border-border-strong bg-surface/80 px-7 text-sm sm:text-base font-semibold text-foreground hover:bg-elevated transition"
              >
                Browse All 8 Labs
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
