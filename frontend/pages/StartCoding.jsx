import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Braces,
  Check,
  Clock,
  Copy,
  Download,
  FolderOpen,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';
import ToolTopbar from '../components/ui/ToolTopbar';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Tabs from '../components/ui/Tabs';
import BottomSheet from '../components/ui/BottomSheet';
import ResizableSplit from '../components/ui/ResizableSplit';
import CodeEditorFrame from '../components/ui/CodeEditorFrame';
import Modal from '../components/ui/Modal';
import { useToast } from '../components/ui/ToastProvider';
import { apiUrl } from '../src/config';
import { copyToClipboard, downloadTextFile, openCodeFile, saveCodeFile } from '../src/lib/fileActions';
import {
  clearGraphicsCanvas,
  detectGraphicsCode,
  graphicsCanvasSize,
  renderGraphicsProgram,
} from '../src/lib/turboGraphics';

const languages = [
  { label: 'C', value: 'c', monaco: 'c', ext: '.c', filename: 'main.c' },
  { label: 'C++', value: 'cpp', monaco: 'cpp', ext: '.cpp', filename: 'main.cpp' },
  { label: 'Python', value: 'python', monaco: 'python', ext: '.py', filename: 'main.py' },
  { label: 'Java', value: 'java', monaco: 'java', ext: '.java', filename: 'Main.java' },
  { label: 'JavaScript', value: 'javascript', monaco: 'javascript', ext: '.js', filename: 'main.js' },
];

const starterCode = {
  c: '#include <stdio.h>\n\nint main() {\n  printf("Hello from BrainBox!\\n");\n  return 0;\n}\n',
  cpp: '#include <iostream>\n\nint main() {\n  std::cout << "Hello from BrainBox!" << std::endl;\n  return 0;\n}\n',
  python: 'print("Hello from BrainBox!")\n',
  java: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello from BrainBox!");\n  }\n}\n',
  javascript: 'console.log("Hello from BrainBox!");\n',
};

const languageByExtension = {
  '.c': 'c',
  '.cpp': 'cpp',
  '.cc': 'cpp',
  '.py': 'python',
  '.java': 'java',
  '.js': 'javascript',
};

const HISTORY_KEY = 'brainbox-compiler-history';

function loadHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 20) : [];
  } catch {
    return [];
  }
}

function getExtensionFromName(filename = '') {
  const dotIndex = filename.lastIndexOf('.');
  return dotIndex < 0 ? '' : filename.slice(dotIndex).toLowerCase();
}

function codeNeedsInput(lang, code) {
  if (lang === 'python') return /\binput\s*\(/.test(code);
  if (lang === 'c') return /\b(scanf|getchar|fgets)\s*\(/.test(code);
  if (lang === 'cpp') return /\b(cin\s*>>|getline\s*\()/.test(code);
  if (lang === 'java') return /\b(Scanner|System\.in|BufferedReader|nextInt|nextLine|nextDouble)\b/.test(code);
  if (lang === 'javascript') return /\bprocess\.stdin\b|\breadFileSync\s*\(\s*0\s*\)/.test(code);
  return false;
}

function buildErrorAssistantReport(rawOutput, lang) {
  const text = (rawOutput || '').trim();
  if (!text || !/\[error\]|error|exception|traceback|compilation failed/i.test(text)) {
    return null;
  }

  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);
  const merged = lines.join(' ');
  const findSourceLine = () => {
    for (const line of lines) {
      let match = line.match(/\bLine\s+(\d+)\b/i);
      if (match) return match[1];
      match = line.match(/\b(?:main\.(?:c|cpp|py|js)|Main\.java):(\d+)(?::\d+)?\b/);
      if (match) return match[1];
      match = line.match(/\bline\s+(\d+)\b/i);
      if (match && !/node:internal|internal\/modules|node_modules/i.test(line)) return match[1];
    }
    return null;
  };
  const lineNumber = findSourceLine();

  let summary = 'The program failed due to a syntax or runtime issue.';
  const fixes = [];
  const likelyCause = [];

  if (/missing\s*\)|expected\s*\)|unterminated|string literal/i.test(merged)) {
    summary = 'There is an unmatched bracket or unterminated string literal.';
    likelyCause.push('A quote or closing parenthesis is missing near the highlighted expression.');
    fixes.push('Check the nearest `(` `)` and quote pairs and close them properly.');
  }
  if (/cannot find symbol|undefined variable|is not defined/i.test(merged)) {
    summary = 'A variable or symbol is used before declaration/import.';
    likelyCause.push('The identifier in your code does not exist in the current scope.');
    fixes.push('Declare the variable before use, or fix the identifier spelling.');
  }
  if (/syntaxerror|unexpected token|expected expression|compilation failed/i.test(merged)) {
    summary = 'There is a syntax error in your code.';
    likelyCause.push('A token is misplaced or missing in one statement.');
    fixes.push('Inspect the exact failing line and rewrite that statement with minimal syntax.');
  }
  if (/index out of range|nullpointer|segmentation fault|out of bounds/i.test(merged)) {
    summary = 'The program crashed due to invalid memory/index access.';
    likelyCause.push('An array/index/memory access exceeded valid bounds.');
    fixes.push('Validate indices and add boundary checks before access.');
  }
  if (lang === 'java' && /class .* is public, should be declared in a file named/i.test(merged)) {
    summary = 'Java class/file naming mismatch.';
    likelyCause.push('The public class name must match the file name exactly.');
    fixes.push('Use `public class Main` or rename the class to match the saved filename.');
  }

  if (fixes.length === 0) {
    fixes.push('Start from the first error line, fix that one, and run again.');
    fixes.push('If many errors appear, they are often cascading from one earlier syntax issue.');
  }

  return { summary, lineNumber, likelyCause, fixes };
}

export default function StartCoding() {
  const { toast } = useToast();
  const [language, setLanguage] = useState('javascript');
  const [codeByLanguage, setCodeByLanguage] = useState(starterCode);
  const [stdinText, setStdinText] = useState('');
  const [output, setOutput] = useState('Ready. Pick a language and click Run to execute your program.');
  const [errorOutput, setErrorOutput] = useState('');
  const [execMeta, setExecMeta] = useState({ status: 'idle', durationMs: null });
  const [running, setRunning] = useState(false);
  const [outputMode, setOutputMode] = useState('console');
  const [activeTab, setActiveTab] = useState('output');
  const [sheetHeight, setSheetHeight] = useState('half');
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState(loadHistory);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [showAssistant, setShowAssistant] = useState(true);
  const canvasRef = useRef(null);
  const runTokenRef = useRef(0);

  const activeLanguage = useMemo(
    () => languages.find((item) => item.value === language) || languages[0],
    [language]
  );

  const currentCode = codeByLanguage[language] || '';
  const needsStdin = useMemo(() => codeNeedsInput(language, currentCode), [language, currentCode]);

  const assistantReport = useMemo(
    () => buildErrorAssistantReport(errorOutput || output, language),
    [errorOutput, language, output]
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 20)));
    } catch {
      // ignore storage errors
    }
  }, [history]);

  useEffect(() => {
    clearGraphicsCanvas(canvasRef.current, '#000000');
    return () => {
      runTokenRef.current += 1;
    };
  }, []);

  const recordHistory = useCallback((entry) => {
    setHistory((prev) => [entry, ...prev].slice(0, 20));
  }, []);

  const runCode = useCallback(async () => {
    const token = runTokenRef.current + 1;
    runTokenRef.current = token;
    const startedAt = performance.now();

    setRunning(true);
    setErrorOutput('');
    setOutput('Executing program...');
    setExecMeta({ status: 'running', durationMs: null });
    setActiveTab('output');
    if (sheetHeight === 'collapsed') setSheetHeight('half');

    try {
      const source = codeByLanguage[language] || '';
      const graphicsRequested = (language === 'c' || language === 'cpp') && detectGraphicsCode(source);

      if (graphicsRequested) {
        setOutputMode('graphics');
        const result = await renderGraphicsProgram(
          source,
          canvasRef.current,
          () => runTokenRef.current !== token
        );
        if (runTokenRef.current !== token || result.cancelled) return;
        const durationMs = Math.round(performance.now() - startedAt);
        setOutput(result.message);
        setExecMeta({ status: result.ok ? 'success' : 'error', durationMs });
        if (!result.ok) setErrorOutput(result.message);
        recordHistory({
          id: `${Date.now()}`,
          language,
          timestamp: new Date().toLocaleTimeString(),
          success: result.ok,
          durationMs,
          preview: source.slice(0, 80),
          output: result.message,
          code: source,
        });
        return;
      }

      setOutputMode('console');
      clearGraphicsCanvas(canvasRef.current, '#000000');

      const response = await fetch(apiUrl('/api/compile'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          code: source,
          stdin: stdinText ? `${stdinText.replace(/\n$/, '')}\n` : '',
        }),
      });

      const result = await response.json();
      const durationMs = Math.round(performance.now() - startedAt);

      if (runTokenRef.current !== token) return;

      if (!response.ok && !result.error && !result.output) {
        throw new Error('Compilation failed');
      }

      const stdout = (result.output || '').trim();
      const stderr = (result.error || '').trim();
      const success = Boolean(result.success);

      setOutput(stdout || (success ? 'Program finished with no console output.' : ''));
      setErrorOutput(stderr);
      setExecMeta({ status: success ? 'success' : 'error', durationMs });

      if (!success && stderr) {
        setActiveTab('errors');
      } else {
        setActiveTab('output');
      }

      recordHistory({
        id: `${Date.now()}`,
        language,
        timestamp: new Date().toLocaleTimeString(),
        success,
        durationMs,
        preview: source.slice(0, 80),
        output: [stdout, stderr].filter(Boolean).join('\n') || 'No output',
        code: source,
      });
    } catch (error) {
      const durationMs = Math.round(performance.now() - startedAt);
      const message = error.message || 'Execution failed';
      setOutput('');
      setErrorOutput(message);
      setExecMeta({ status: 'error', durationMs });
      setActiveTab('errors');
      recordHistory({
        id: `${Date.now()}`,
        language,
        timestamp: new Date().toLocaleTimeString(),
        success: false,
        durationMs,
        preview: (codeByLanguage[language] || '').slice(0, 80),
        output: message,
        code: codeByLanguage[language] || '',
      });
    } finally {
      if (runTokenRef.current === token) {
        setRunning(false);
      }
    }
  }, [codeByLanguage, language, recordHistory, sheetHeight, stdinText]);

  const handleSave = useCallback(async () => {
    const result = await saveCodeFile({
      filename: activeLanguage.filename,
      content: currentCode,
      extension: activeLanguage.ext,
      description: `${activeLanguage.label} source file`,
    });
    if (result.cancelled) return;
    if (result.ok) {
      toast(
        result.method === 'picker'
          ? `Saved ${result.filename}`
          : `Downloaded ${result.filename}`,
        'success'
      );
    }
  }, [activeLanguage, currentCode, toast]);

  const handleOpen = useCallback(async () => {
    const result = await openCodeFile('.c,.cpp,.cc,.py,.java,.js,.txt');
    if (result.cancelled) return;
    if (!result.ok) {
      toast(result.error || 'Could not open file', 'error');
      return;
    }
    const ext = getExtensionFromName(result.name);
    const detected = languageByExtension[ext] || language;
    setCodeByLanguage((prev) => ({ ...prev, [detected]: result.content }));
    setLanguage(detected);
    toast(`Opened ${result.name}`, 'success');
  }, [language, toast]);

  const handleCopy = useCallback(async () => {
    const ok = await copyToClipboard(currentCode);
    if (ok) {
      setCopied(true);
      toast('Code copied to clipboard', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      toast('Copy failed', 'error');
    }
  }, [currentCode, toast]);

  const handleDownload = useCallback(() => {
    downloadTextFile(activeLanguage.filename, currentCode);
    toast(`Downloaded ${activeLanguage.filename}`, 'success');
  }, [activeLanguage.filename, currentCode, toast]);

  const handleResetConfirm = useCallback(() => {
    runTokenRef.current += 1;
    setRunning(false);
    setCodeByLanguage((prev) => ({ ...prev, [language]: starterCode[language] }));
    setOutput('Starter template restored.');
    setErrorOutput('');
    setExecMeta({ status: 'idle', durationMs: null });
    setOutputMode('console');
    clearGraphicsCanvas(canvasRef.current, '#000000');
    setResetModalOpen(false);
    toast(`Reset ${activeLanguage.label} starter code`, 'info');
  }, [activeLanguage.label, language, toast]);

  const handleClearOutput = useCallback(() => {
    runTokenRef.current += 1;
    setOutput('');
    setErrorOutput('');
    setExecMeta({ status: 'idle', durationMs: null });
    setOutputMode('console');
    clearGraphicsCanvas(canvasRef.current, '#000000');
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      const key = event.key.toLowerCase();
      if (key === 's') {
        event.preventDefault();
        void handleSave();
      } else if (key === 'o') {
        event.preventDefault();
        void handleOpen();
      } else if (key === 'enter') {
        event.preventDefault();
        void runCode();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleOpen, handleSave, runCode]);

  const statusBadge = useMemo(() => {
    if (running) return { label: 'Running...', tone: 'cyan', pulse: true };
    if (execMeta.status === 'success') return { label: `Succeeded · ${execMeta.durationMs}ms`, tone: 'emerald', pulse: false };
    if (execMeta.status === 'error') return { label: 'Error', tone: 'rose', pulse: false };
    return { label: 'Ready', tone: 'neutral', pulse: false };
  }, [execMeta, running]);

  const panelTabs = useMemo(
    () => [
      { id: 'output', label: 'Output', icon: Terminal },
      { id: 'input', label: 'Input', icon: Braces },
      {
        id: 'errors',
        label: 'Errors',
        icon: AlertTriangle,
        count: errorOutput ? 1 : 0,
        countTone: 'error',
      },
      { id: 'history', label: 'History', icon: Clock, count: history.length },
    ],
    [errorOutput, history.length]
  );

  const panelContent = (
    <div className="flex h-full flex-col bg-canvas/80 overflow-hidden">
      {activeTab === 'output' && (
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
          {outputMode === 'graphics' ? (
            <div className="rounded-xl border border-border bg-black p-2">
              <p className="mb-2 px-1 font-mono text-[10px] uppercase tracking-wider text-sky-400">
                Graphics Canvas Output
              </p>
              <canvas
                ref={canvasRef}
                width={graphicsCanvasSize.width}
                height={graphicsCanvasSize.height}
                className="block aspect-[640/420] w-full rounded-lg border border-border bg-black"
              />
            </div>
          ) : (
            <canvas ref={canvasRef} className="hidden" width={graphicsCanvasSize.width} height={graphicsCanvasSize.height} />
          )}

          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-subtle">
            <span>
              {execMeta.status === 'success'
                ? `Exit 0 · ${execMeta.durationMs} ms`
                : execMeta.status === 'error'
                  ? `Failed · ${execMeta.durationMs ?? 0} ms`
                  : execMeta.status === 'running'
                    ? 'Running...'
                    : 'Console'}
            </span>
            <button
              type="button"
              onClick={handleClearOutput}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-subtle hover:bg-elevated hover:text-foreground transition"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </button>
          </div>

          <pre className="whitespace-pre-wrap break-words rounded-xl border border-border bg-[#060a14] p-3.5 font-mono text-xs sm:text-sm leading-relaxed text-emerald-300 min-h-[110px]">
            {output || (errorOutput ? 'See Errors tab for diagnostic details.' : 'No output yet.')}
          </pre>

          {errorOutput ? (
            <div className="rounded-xl border border-rose-500/35 bg-rose-950/35 p-3">
              <p className="text-xs font-semibold text-rose-300 mb-1">Errors / Stderr</p>
              <pre className="whitespace-pre-wrap break-words font-mono text-xs text-rose-200/90">
                {errorOutput}
              </pre>
            </div>
          ) : null}

          {needsStdin && !stdinText.trim() ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-200">
              <span>This code reads standard input. Add inputs before running.</span>
              <button
                type="button"
                onClick={() => setActiveTab('input')}
                className="shrink-0 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 font-semibold hover:bg-amber-500/25 transition"
              >
                Open Input
              </button>
            </div>
          ) : null}
        </div>
      )}

      {activeTab === 'input' && (
        <div className="flex flex-1 flex-col gap-2.5 p-3 sm:p-4 overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-foreground">Standard Input (stdin)</p>
              <p className="text-[11px] text-muted">
                Provide one input value per line for `input()`, `scanf()`, `cin`, or `Scanner`.
              </p>
            </div>
            {stdinText ? (
              <Button variant="ghost" size="xs" onClick={() => setStdinText('')}>
                Clear
              </Button>
            ) : null}
          </div>
          <textarea
            value={stdinText}
            onChange={(event) => setStdinText(event.target.value)}
            placeholder={'Example:\n42\nBrainBox'}
            spellCheck={false}
            className="flex-1 min-h-[120px] w-full resize-none rounded-xl border border-border bg-[#060a14] p-3 font-mono text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
          />
        </div>
      )}

      {activeTab === 'errors' && (
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
          {!errorOutput && !assistantReport ? (
            <div className="flex h-full min-h-[140px] flex-col items-center justify-center rounded-xl border border-dashed border-border text-center p-6">
              <Check className="h-6 w-6 text-emerald-400 mb-2" />
              <p className="text-sm font-medium text-foreground">No errors detected</p>
              <p className="mt-1 text-xs text-muted">Run your program to check for syntax or runtime issues.</p>
            </div>
          ) : (
            <>
              {errorOutput ? (
                <div className="rounded-xl border border-rose-500/35 bg-rose-950/35 p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-rose-300 mb-2">
                    Raw Compiler / Runtime Error
                  </p>
                  <pre className="whitespace-pre-wrap break-words font-mono text-xs text-rose-100 leading-relaxed">
                    {errorOutput}
                  </pre>
                </div>
              ) : null}

              {assistantReport ? (
                <div className="rounded-xl border border-amber-400/35 bg-amber-950/25 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Error Assistant
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAssistant((v) => !v)}
                      className="text-[11px] text-amber-200/80 hover:text-amber-100"
                    >
                      {showAssistant ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {showAssistant ? (
                    <>
                      <p className="text-sm font-semibold text-amber-100">{assistantReport.summary}</p>
                      {assistantReport.lineNumber ? (
                        <Badge tone="amber">Likely line: {assistantReport.lineNumber}</Badge>
                      ) : null}
                      {assistantReport.likelyCause.length > 0 ? (
                        <ul className="list-disc pl-4 space-y-1 text-xs text-amber-100/90">
                          {assistantReport.likelyCause.map((item, idx) => (
                            <li key={`c-${idx}`}>{item}</li>
                          ))}
                        </ul>
                      ) : null}
                      <ul className="list-disc pl-4 space-y-1 text-xs text-emerald-200/90">
                        {assistantReport.fixes.map((item, idx) => (
                          <li key={`f-${idx}`}>{item}</li>
                        ))}
                      </ul>
                    </>
                  ) : null}
                </div>
              ) : null}
            </>
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-foreground">Recent Executions</p>
            {history.length > 0 ? (
              <Button variant="ghost" size="xs" onClick={() => setHistory([])}>
                Clear all
              </Button>
            ) : null}
          </div>

          {history.length === 0 ? (
            <div className="flex min-h-[140px] flex-col items-center justify-center rounded-xl border border-dashed border-border text-center p-6">
              <Clock className="h-6 w-6 text-subtle mb-2" />
              <p className="text-sm font-medium text-foreground">No runs yet</p>
              <p className="mt-1 text-xs text-muted">Your last 20 executions will appear here.</p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-border bg-panel p-3 space-y-2 hover:border-border-strong transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Badge tone={item.success ? 'emerald' : 'rose'}>
                      {item.language.toUpperCase()}
                    </Badge>
                    <span className="text-[11px] font-mono text-subtle truncate">
                      {item.timestamp} · {item.durationMs}ms
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => {
                      setLanguage(item.language);
                      setCodeByLanguage((prev) => ({ ...prev, [item.language]: item.code }));
                      setOutput(item.output);
                      setActiveTab('output');
                      toast('Restored code from history', 'info');
                    }}
                  >
                    Restore
                  </Button>
                </div>
                <pre className="truncate font-mono text-[11px] text-muted">{item.preview}</pre>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="ide-shell">
      <ToolTopbar
        title="BrainBox IDE"
        subtitle="Universal Language Compiler"
        icon={Braces}
        iconClassName="text-sky-400"
        status={statusBadge.label}
        statusTone={statusBadge.tone}
        statusPulse={statusBadge.pulse}
        leftSlot={
          <select
            aria-label="Select programming language"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="h-9 rounded-lg border border-border bg-elevated px-2.5 text-xs sm:text-sm font-medium text-foreground focus:border-sky-400 focus:outline-none"
          >
            {languages.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        }
        primaryAction={
          <Button
            variant="primary"
            size="sm"
            loading={running}
            onClick={runCode}
            className="min-h-[38px] px-3.5"
          >
            {!running ? <Play className="h-3.5 w-3.5 fill-current" /> : null}
            <span>Run</span>
          </Button>
        }
        desktopActions={
          <>
            <Button variant="secondary" size="sm" onClick={handleSave} title="Save (Ctrl+S)">
              <Save className="h-3.5 w-3.5" />
              Save
            </Button>
            <Button variant="secondary" size="sm" onClick={handleOpen} title="Open (Ctrl+O)">
              <FolderOpen className="h-3.5 w-3.5" />
              Open
            </Button>
            <Button variant="secondary" size="sm" onClick={handleCopy} title="Copy code">
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button variant="secondary" size="sm" onClick={handleDownload} title="Download source file">
              <Download className="h-3.5 w-3.5" />
              Download
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setResetModalOpen(true)} title="Reset starter code">
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          </>
        }
        menuItems={[
          { label: 'Save code', icon: Save, onClick: handleSave },
          { label: 'Open local file', icon: FolderOpen, onClick: handleOpen },
          { label: 'Copy code', icon: Copy, onClick: handleCopy },
          { label: 'Download file', icon: Download, onClick: handleDownload },
          { label: 'Clear output', icon: Trash2, onClick: handleClearOutput },
          { label: 'Reset starter code', icon: RotateCcw, onClick: () => setResetModalOpen(true), danger: true },
        ]}
      />

      {/* Mobile language & quick-action bar */}
      <div className="flex lg:hidden shrink-0 items-center justify-between gap-2 border-b border-border bg-panel px-2.5 py-1.5 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5 shrink-0 sm:hidden">
          <label htmlFor="mobile-lang-select" className="sr-only">
            Language
          </label>
          <select
            id="mobile-lang-select"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="h-9 rounded-lg border border-border-strong bg-elevated px-2.5 text-xs font-semibold text-foreground focus:border-sky-400 focus:outline-none"
            style={{ height: '36px', paddingTop: 0, paddingBottom: 0, lineHeight: '36px' }}
          >
            {languages.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 text-xs font-medium text-muted hover:text-foreground"
            aria-label="Save code"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save</span>
          </button>
          <button
            type="button"
            onClick={handleOpen}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 text-xs font-medium text-muted hover:text-foreground"
            aria-label="Open file"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>Open</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 text-xs font-medium text-muted hover:text-foreground"
            aria-label="Copy code"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>Copy</span>
          </button>
          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 text-xs font-medium text-muted hover:text-foreground"
            aria-label="Reset code"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Desktop split layout */}
      <main id="main-content" className="hidden lg:flex flex-1 min-h-0 overflow-hidden">
        <ResizableSplit
          initialRatio={0.62}
          left={
            <div className="flex h-full flex-col bg-canvas">
              <div className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-panel px-4 text-xs font-mono text-muted">
                <span>{activeLanguage.filename}</span>
                <span className="text-subtle">Ctrl+Enter to run · Ctrl+S to save</span>
              </div>
              <div className="flex-1 min-h-0">
                <CodeEditorFrame
                  language={activeLanguage.monaco}
                  value={currentCode}
                  onChange={(value) =>
                    setCodeByLanguage((prev) => ({ ...prev, [language]: value }))
                  }
                />
              </div>
            </div>
          }
          right={
            <div className="flex h-full flex-col border-l border-border bg-surface">
              <div className="flex h-11 shrink-0 items-center border-b border-border bg-panel px-2.5">
                <Tabs tabs={panelTabs} active={activeTab} onChange={setActiveTab} size="xs" />
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">{panelContent}</div>
            </div>
          }
        />
      </main>

      {/* Mobile IDE layout: full-width editor + expandable bottom sheet */}
      <div className="flex lg:hidden flex-1 min-h-0 flex-col overflow-hidden">
        <div className="flex-1 min-h-0 bg-canvas">
          <CodeEditorFrame
            language={activeLanguage.monaco}
            value={currentCode}
            onChange={(value) =>
              setCodeByLanguage((prev) => ({ ...prev, [language]: value }))
            }
          />
        </div>
        <BottomSheet
          tabs={panelTabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          heightState={sheetHeight}
          onHeightChange={setSheetHeight}
        >
          {panelContent}
        </BottomSheet>
      </div>

      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title={`Reset ${activeLanguage.label} code?`}
        description="This replaces the current editor contents with the default starter snippet."
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleResetConfirm}>
              Reset Code
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          Your previous executions will remain available in the History tab.
        </p>
      </Modal>
    </div>
  );
}
