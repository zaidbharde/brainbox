import {
  Braces,
  Cpu,
  Database,
  Globe,
  Layers,
  MonitorCog,
  Rocket,
  ServerCog,
  ShieldCheck,
  Sigma,
  Smartphone,
  Terminal,
  TerminalSquare,
  Zap,
} from 'lucide-react';
import { ANDROID_BOX_URL, LINUX_TERMINAL_URL, STUDIO_URL } from '../config';

export const TOOLS = [
  {
    id: 'compiler',
    name: 'Universal Language Compiler',
    shortName: 'Compiler IDE',
    description:
      'Write, compile, and run C, C++, Python, Java, and JavaScript with Monaco editing, stdin support, BGI graphics detection, and an error assistant.',
    capabilities: ['C', 'C++', 'Python', 'Java', 'JavaScript'],
    badge: 'IDE',
    to: '/start-coding',
    external: false,
    icon: Braces,
    accent: 'from-sky-500/20 to-blue-600/20 border-sky-400/30 text-sky-400',
    glow: 'hover:border-sky-400/50',
  },
  {
    id: 'x86-studio',
    name: 'x86 Studio',
    shortName: 'x86 Studio',
    description:
      'Browser-based 8086 assembly IDE and virtual CPU debugger with register inspection, step debugging, pipeline analytics, and time-travel trace.',
    capabilities: ['8086 ASM', 'High-Level', 'Debugger', 'Registers'],
    badge: 'Systems',
    to: STUDIO_URL,
    external: false,
    hardNav: true,
    icon: Cpu,
    accent: 'from-purple-500/20 to-indigo-600/20 border-purple-400/30 text-purple-400',
    glow: 'hover:border-purple-400/50',
  },
  {
    id: 'android-box',
    name: 'Android Box',
    shortName: 'Android Box',
    description:
      'Browser Android IDE connected to a real Gradle backend for project exploration, code editing, sync, logcat output, and APK builds.',
    capabilities: ['Kotlin', 'Java', 'XML', 'Gradle APK'],
    badge: 'Mobile',
    to: ANDROID_BOX_URL,
    external: true,
    icon: Smartphone,
    accent: 'from-emerald-500/20 to-teal-600/20 border-emerald-400/30 text-emerald-400',
    glow: 'hover:border-emerald-400/50',
  },
  {
    id: 'linux-terminal',
    name: 'Linux Terminal',
    shortName: 'Linux Shell',
    description:
      'Interactive browser-based Linux virtual terminal powered by xterm.js with real shell sessions, quick reference, and guided learning mode.',
    capabilities: ['Bash / Shell', 'xterm.js', 'Learning Mode'],
    badge: 'Shell',
    to: LINUX_TERMINAL_URL,
    external: true,
    icon: TerminalSquare,
    accent: 'from-lime-500/20 to-emerald-600/20 border-lime-400/30 text-lime-400',
    glow: 'hover:border-lime-400/50',
  },
  {
    id: 'python-idle',
    name: 'Python IDLE',
    shortName: 'Python IDLE',
    description:
      'Persistent interactive Python REPL session where variables survive across commands, paired with a script editor for full program runs.',
    capabilities: ['Python 3', 'Live REPL', 'Script Editor'],
    badge: 'REPL',
    to: '/python-idle',
    external: false,
    icon: Terminal,
    accent: 'from-amber-500/20 to-yellow-600/20 border-amber-400/30 text-amber-400',
    glow: 'hover:border-amber-400/50',
  },
  {
    id: 'sql-lab',
    name: 'SQL Lab',
    shortName: 'SQL Lab',
    description:
      'MySQL-compatible SQL playground backed by SQLite with multi-statement execution, table browser, schema inspector, and tabular results.',
    capabilities: ['SELECT', 'DDL / DML', 'SQLite Runtime'],
    badge: 'Data',
    to: '/sql-lab',
    external: false,
    icon: Database,
    accent: 'from-blue-500/20 to-cyan-600/20 border-blue-400/30 text-blue-400',
    glow: 'hover:border-blue-400/50',
  },
  {
    id: 'matlab-lab',
    name: 'MATLAB Lab',
    shortName: 'MATLAB Lab',
    description:
      'Scientific computing lab powered by GNU Octave for matrix math, signal processing, console output, and rendered figure plots.',
    capabilities: ['MATLAB / Octave', 'Plots', 'Matrices'],
    badge: 'Scientific',
    to: '/octave',
    external: false,
    icon: Sigma,
    accent: 'from-cyan-500/20 to-teal-600/20 border-cyan-400/30 text-cyan-400',
    glow: 'hover:border-cyan-400/50',
  },
  {
    id: 'turbo-c',
    name: 'Turbo C++ Lab',
    shortName: 'Turbo C++',
    description:
      'Classic Turbo C++ BGI graphics canvas emulator supporting shapes, animations, and floodfill, plus backend C++ compilation for console programs.',
    capabilities: ['graphics.h', 'BGI Canvas', 'C++ Compile'],
    badge: 'Graphics',
    to: '/turbo-c',
    external: false,
    icon: MonitorCog,
    accent: 'from-fuchsia-500/20 to-purple-600/20 border-fuchsia-400/30 text-fuchsia-400',
    glow: 'hover:border-fuchsia-400/50',
  },
];

export const PLATFORM_FEATURES = [
  {
    icon: Braces,
    title: 'Multi-language compilation',
    description: 'Run C, C++, Python, Java, and JavaScript from a single Monaco-powered IDE with pluggable backend runners.',
  },
  {
    icon: ServerCog,
    title: 'Online code execution',
    description: 'Backend API routes execute user code inside isolated temp workspaces and stream clean output and diagnostics.',
  },
  {
    icon: Smartphone,
    title: 'Android development environment',
    description: 'Browse Android project trees, edit Kotlin/Java/XML files, sync with backend Gradle, view logcat, and trigger APK builds.',
  },
  {
    icon: Cpu,
    title: 'Assembly programming',
    description: 'Write and debug 8086 assembly with live register views, breakpoints, instruction inspection, and time-travel execution.',
  },
  {
    icon: TerminalSquare,
    title: 'Linux terminal',
    description: 'Practice real shell commands in a browser xterm.js session equipped with quick reference and interactive lessons.',
  },
  {
    icon: Database,
    title: 'SQL experimentation',
    description: 'Run CREATE, INSERT, UPDATE, DELETE, and SELECT statements against a persistent SQLite database with table inspection.',
  },
  {
    icon: Sigma,
    title: 'Scientific computing',
    description: 'Execute MATLAB-compatible scripts through GNU Octave and preview generated high-resolution plots directly in-browser.',
  },
  {
    icon: Globe,
    title: 'Browser-based development',
    description: 'Mobile-first workspaces with dark and light themes let you code smoothly from laptops, tablets, or phones.',
  },
  {
    icon: Zap,
    title: 'No complicated local setup',
    description: 'Open a lab and start coding immediately without installing GCC, JDK, Python, Octave, or Android Studio locally.',
  },
];

export const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Choose your lab',
    description: 'Pick from 8 specialized environments — compilers, 8086 assembly, Android, Linux, Python REPL, SQL, Octave, or Turbo C++.',
  },
  {
    step: '02',
    title: 'Write & configure',
    description: 'Edit code with syntax highlighting, line numbers, stdin input panels, file import/save, and responsive mobile controls.',
  },
  {
    step: '03',
    title: 'Compile, execute & inspect',
    description: 'Run code through real backend runtimes or browser emulators and inspect console output, plots, tables, logs, or canvas graphics.',
  },
];

export const WHY_CHOOSE = [
  {
    icon: Layers,
    title: 'Unified ecosystem',
    description: 'Everything from systems programming and SQL to Android builds lives under one consistent, distraction-free interface.',
  },
  {
    icon: Rocket,
    title: 'Real execution backends',
    description: 'Actual GCC/G++, Python, Java, Node, SQLite, GNU Octave, and Gradle pipelines — plus an accurate 8086 CPU and BGI emulator.',
  },
  {
    icon: ShieldCheck,
    title: 'Built for learning & labs',
    description: 'Error Assistant hints, guided Linux lessons, time-travel 8086 debugging, and instant resets make coursework faster.',
  },
];

export const SUPPORTED_LANGUAGES = [
  { name: 'C', group: 'Compiled', color: 'text-sky-400 border-sky-400/25 bg-sky-500/10' },
  { name: 'C++', group: 'Compiled', color: 'text-blue-400 border-blue-400/25 bg-blue-500/10' },
  { name: 'Java', group: 'JVM', color: 'text-amber-400 border-amber-400/25 bg-amber-500/10' },
  { name: 'Python 3', group: 'IDE + REPL', color: 'text-yellow-300 border-yellow-400/25 bg-yellow-500/10' },
  { name: 'JavaScript', group: 'Node.js', color: 'text-emerald-400 border-emerald-400/25 bg-emerald-500/10' },
  { name: 'SQL', group: 'SQLite / MySQL syntax', color: 'text-cyan-400 border-cyan-400/25 bg-cyan-500/10' },
  { name: 'MATLAB / Octave', group: 'Scientific', color: 'text-teal-400 border-teal-400/25 bg-teal-500/10' },
  { name: '8086 Assembly', group: 'Emulator', color: 'text-purple-400 border-purple-400/25 bg-purple-500/10' },
  { name: 'Kotlin / XML', group: 'Android Box', color: 'text-emerald-300 border-emerald-400/25 bg-emerald-500/10' },
  { name: 'Shell / Bash', group: 'Linux Terminal', color: 'text-lime-400 border-lime-400/25 bg-lime-500/10' },
  { name: 'BGI Graphics', group: 'Turbo C++', color: 'text-fuchsia-400 border-fuchsia-400/25 bg-fuchsia-500/10' },
];

export const FAQ_ITEMS = [
  {
    q: 'Do I need to install compilers or SDKs locally?',
    a: 'No. BrainBox runs C, C++, Python, Java, JavaScript, SQL, GNU Octave, and Android Gradle builds through its backend APIs, while 8086 Studio and Turbo C++ BGI graphics execute directly in your browser.',
  },
  {
    q: 'Which languages are supported in the Universal Language Compiler?',
    a: 'The Universal Language Compiler supports C, C++, Python, Java, and JavaScript, with standard input (stdin), file open/save/download, copy, execution history, and automatic BGI graphics rendering for C/C++ graphics.h programs.',
  },
  {
    q: 'Does BrainBox work on mobile phones and tablets?',
    a: 'Yes. Every environment includes a dedicated mobile layout with slide-out navigation, readable editor sizing, expandable bottom output sheets, horizontally scrollable SQL tables, and touch-friendly controls.',
  },
  {
    q: 'Is Android Box a real Gradle build environment or a mockup?',
    a: 'Android Box connects to the BrainBox backend (/api/android-lab) to manage project files, sync changes, stream real Gradle build logs via Server-Sent Events, and serve compiled APK artifacts when the backend SDK is configured.',
  },
  {
    q: 'How does the Python IDLE differ from the compiler IDE?',
    a: 'Python IDLE maintains a live persistent Python interpreter session where variables and functions persist across commands — plus a Script Editor tab when you want to write and run multi-line Python scripts.',
  },
  {
    q: 'Are there any restrictions in MATLAB Lab or Linux Terminal?',
    a: 'Yes. MATLAB Lab blocks unsafe shell escape commands (such as system(), unix(), dos(), popen(), and ! escapes) to keep execution safe. Linux Terminal runs inside its dedicated terminal service with session management and learning mode.',
  },
];
