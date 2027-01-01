import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Braces,
  Check,
  Code2,
  Copy,
  Download,
  Eraser,
  LogOut,
  Play,
  RefreshCw,
  Save,
  Send,
  Terminal,
  TerminalSquare,
  Trash2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ToolTopbar from '../components/ui/ToolTopbar';
import Button from '../components/ui/Button';
import Tabs from '../components/ui/Tabs';
import BottomSheet from '../components/ui/BottomSheet';
import ResizableSplit from '../components/ui/ResizableSplit';
import CodeEditorFrame from '../components/ui/CodeEditorFrame';
import { useToast } from '../components/ui/ToastProvider';
import { apiUrl } from '../src/config';
import { copyToClipboard, downloadTextFile, saveCodeFile } from '../src/lib/fileActions';

const STARTER_PYTHON = `# BrainBox Python Lab
def greet(name):
    return f"Hello, {name}! Welcome to BrainBox."

for i in range(1, 4):
    print(f"[{i}]", greet("Developer"))
`;

function pushHistory(setHistory, entry) {
  setHistory((prev) => [...prev, { id: `${Date.now()}-${Math.random()}`, ...entry }]);
}

export default function PythonIdle() {
  const navigate = useNavigate();
  const { toast } = useToast();

  // Mode: 'editor' (script editor + /api/compile) or 'repl' (persistent /api/python-idle/* session)
  const [mode, setMode] = useState('editor');

  // Script Editor state
  const [code, setCode] = useState(STARTER_PYTHON);
  const [stdinText, setStdinText] = useState('');
  const [scriptOutput, setScriptOutput] = useState('Ready. Write Python code and tap Run.');
  const [scriptError, setScriptError] = useState('');
  const [scriptRunning, setScriptRunning] = useState(false);
  const [scriptTab, setScriptTab] = useState('output');
  const [sheetHeight, setSheetHeight] = useState('half');
  const [copied, setCopied] = useState(false);
  const [lastDuration, setLastDuration] = useState(null);

  // Interactive REPL (IDLE) state
  const [sessionId, setSessionId] = useState('');
  const [line, setLine] = useState('');
  const [cmdHistory, setCmdHistory] = useState([]);
  const [cmdIndex, setCmdIndex] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [replInitialized, setReplInitialized] = useState(false);
  const [history, setHistory] = useState([
    {
      id: 'boot',
      type: 'system',
      text: 'Python 3 Interactive (IDLE Mode). Variables persist until restart, exit, refresh, or timeout.',
    },
  ]);

  const inputRef = useRef(null);
  const outputRef = useRef(null);

  const appendSystem = useCallback((text) => pushHistory(setHistory, { type: 'system', text }), []);
  const appendOutput = useCallback((text) => {
    if (!text?.trim()) return;
    pushHistory(setHistory, { type: 'output', text });
  }, []);
  const appendError = useCallback((text) => {
    if (!text?.trim()) return;
    pushHistory(setHistory, { type: 'error', text });
  }, []);

  const createSession = useCallback(async () => {
    setConnecting(true);
    try {
      const response = await fetch(apiUrl('/api/python-idle/session'), { method: 'POST' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Failed to create session');
      setSessionId(result.sessionId);
      appendSystem('Session connected. Type Python expressions or statements below.');
      return result.sessionId;
    } catch (error) {
      appendError(`[connection error] ${error.message}`);
      return '';
    } finally {
      setConnecting(false);
    }
  }, [appendError, appendSystem]);

  // Connect REPL lazily when switching to REPL tab so editor loads instantly
  useEffect(() => {
    if (mode === 'repl' && !replInitialized) {
      setReplInitialized(true);
      void createSession();
    }
  }, [createSession, mode, replInitialized]);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [history]);

  useEffect(() => {
    if (mode === 'repl' && inputRef.current && !connecting && !busy && sessionId) {
      inputRef.current.focus();
    }
  }, [busy, connecting, mode, sessionId]);

  useEffect(() => {
    return () => {
      if (!sessionId) return;
      fetch(apiUrl('/api/python-idle/exit'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
        keepalive: true,
      }).catch(() => {});
    };
  }, [sessionId]);

  const runScript = useCallback(async () => {
    if (!code.trim()) {
      setScriptError('Please enter Python code before running.');
      setScriptTab('errors');
      return;
    }
    setScriptRunning(true);
    setScriptError('');
    setScriptOutput('Running Python...');
    setScriptTab('output');
    if (sheetHeight === 'collapsed') setSheetHeight('half');
    const startedAt = performance.now();

    try {
      const response = await fetch(apiUrl('/api/compile'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: 'python',
          code,
          stdin: stdinText ? `${stdinText.replace(/\n$/, '')}\n` : '',
        }),
      });
      const result = await response.json();
      setLastDuration(Math.round(performance.now() - startedAt));
      const stdout = (result.output || '').trim();
      const stderr = (result.error || '').trim();
      setScriptOutput(stdout || (result.success ? 'Execution completed with no output.' : ''));
      setScriptError(stderr);
      if (!result.success && stderr) setScriptTab('errors');
    } catch (error) {
      setLastDuration(Math.round(performance.now() - startedAt));
      setScriptOutput('');
      setScriptError(error.message || 'Execution failed');
      setScriptTab('errors');
    } finally {
      setScriptRunning(false);
    }
  }, [code, sheetHeight, stdinText]);

  const runLine = useCallback(async () => {
    const currentLine = line;
    if (!currentLine.trim() || !sessionId || busy) return;

    setBusy(true);
    setLine('');
    setCmdHistory((prev) => [currentLine, ...prev].slice(0, 50));
    setCmdIndex(-1);
    pushHistory(setHistory, { type: 'input', text: currentLine });

    try {
      const response = await fetch(apiUrl('/api/python-idle/execute'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, line: currentLine }),
      });
      const result = await response.json();

      if (response.status === 410) {
        appendError(result.error || 'Session expired.');
        const newSessionId = await createSession();
        if (newSessionId) appendSystem('Previous session ended. New session created.');
        return;
      }

      if (!response.ok) throw new Error(result.error || 'Execution failed');
      appendOutput(result.output);
      appendError(result.error);
    } catch (error) {
      appendError(`[execution error] ${error.message}`);
    } finally {
      setBusy(false);
    }
  }, [appendError, appendOutput, appendSystem, busy, createSession, line, sessionId]);

  const restartSession = useCallback(async () => {
    setBusy(true);
    try {
      const response = await fetch(apiUrl('/api/python-idle/restart'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not restart session');
      setSessionId(result.sessionId);
      appendSystem('Session restarted. Interpreter state cleared.');
      toast('Python REPL session restarted', 'info');
    } catch (error) {
      appendError(`[restart error] ${error.message}`);
    } finally {
      setBusy(false);
    }
  }, [appendError, appendSystem, sessionId, toast]);

  const exitSession = useCallback(async () => {
    if (sessionId) {
      setBusy(true);
      try {
        await fetch(apiUrl('/api/python-idle/exit'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId }),
        });
      } finally {
        setBusy(false);
      }
    }
    navigate('/');
  }, [navigate, sessionId]);

  const handleSave = useCallback(async () => {
    const result = await saveCodeFile({
      filename: 'script.py',
      content: code,
      extension: '.py',
      description: 'Python file',
    });
    if (result.ok) toast(`Saved ${result.filename}`, 'success');
  }, [code, toast]);

  const handleDownload = useCallback(() => {
    downloadTextFile('script.py', code);
    toast('Downloaded script.py', 'success');
  }, [code, toast]);

  const handleCopy = useCallback(async () => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopied(true);
      toast('Python code copied', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    }
  }, [code, toast]);

  const statusInfo = useMemo(() => {
    if (mode === 'repl') {
      if (connecting) return { label: 'Connecting...', tone: 'amber', pulse: true };
      if (!sessionId) return { label: 'Disconnected', tone: 'rose', pulse: false };
      return busy
        ? { label: 'Running...', tone: 'cyan', pulse: true }
        : { label: 'Connected', tone: 'emerald', pulse: false };
    }
    if (scriptRunning) return { label: 'Running...', tone: 'cyan', pulse: true };
    if (scriptError) return { label: 'Error', tone: 'rose', pulse: false };
    return {
      label: lastDuration !== null ? `Ready · ${lastDuration}ms` : 'Ready',
      tone: 'emerald',
      pulse: false,
    };
  }, [busy, connecting, lastDuration, mode, scriptError, scriptRunning, sessionId]);

  const scriptTabs = useMemo(
    () => [
      { id: 'output', label: 'Output', icon: Terminal },
      { id: 'input', label: 'Input', icon: Braces },
      {
        id: 'errors',
        label: 'Errors',
        icon: AlertTriangle,
        count: scriptError ? 1 : 0,
        countTone: 'error',
      },
    ],
    [scriptError]
  );

  const scriptPanelBody = (
    <div className="flex h-full flex-col bg-canvas/80 overflow-hidden">
      {scriptTab === 'output' && (
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-subtle">
            <span>{lastDuration !== null ? `Last run: ${lastDuration} ms` : 'Python 3 Console'}</span>
            <button
              type="button"
              onClick={() => {
                setScriptOutput('');
                setScriptError('');
              }}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-elevated hover:text-foreground transition"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </button>
          </div>
          <pre className="min-h-[120px] whitespace-pre-wrap break-words rounded-xl border border-border bg-[#060a14] p-3.5 font-mono text-xs sm:text-sm leading-relaxed text-emerald-300">
            {scriptOutput || (scriptError ? 'Check the Errors tab for traceback details.' : 'No output.')}
          </pre>
        </div>
      )}

      {scriptTab === 'input' && (
        <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4 overflow-y-auto">
          <p className="text-xs font-semibold text-foreground">Standard Input (stdin)</p>
          <p className="text-[11px] text-muted">Enter values read by Python&apos;s `input()`, one per line.</p>
          <textarea
            value={stdinText}
            onChange={(event) => setStdinText(event.target.value)}
            placeholder={'Alice\n20'}
            spellCheck={false}
            className="flex-1 min-h-[120px] w-full resize-none rounded-xl border border-border bg-[#060a14] p-3 font-mono text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
          />
        </div>
      )}

      {scriptTab === 'errors' && (
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {scriptError ? (
            <div className="rounded-xl border border-rose-500/35 bg-rose-950/35 p-3.5">
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-rose-300">
                Traceback / Error
              </p>
              <pre className="whitespace-pre-wrap break-words font-mono text-xs text-rose-100 leading-relaxed">
                {scriptError}
              </pre>
            </div>
          ) : (
            <div className="flex h-full min-h-[120px] flex-col items-center justify-center rounded-xl border border-dashed border-border text-center p-6">
              <Check className="h-5 w-5 text-emerald-400 mb-2" />
              <p className="text-sm font-medium text-foreground">No Python errors</p>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="ide-shell">
      <ToolTopbar
        title="Python IDLE"
        subtitle="Script Editor & Live REPL"
        icon={TerminalSquare}
        iconClassName="text-amber-400"
        status={statusInfo.label}
        statusTone={statusInfo.tone}
        statusPulse={statusInfo.pulse}
        primaryAction={
          mode === 'editor' ? (
            <Button
              variant="primary"
              size="sm"
              loading={scriptRunning}
              onClick={runScript}
              className="min-h-[38px] px-3.5"
            >
              {!scriptRunning ? <Play className="h-3.5 w-3.5 fill-current" /> : null}
              <span>Run</span>
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={restartSession}
              disabled={busy || connecting}
              className="min-h-[38px]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Restart</span>
            </Button>
          )
        }
        desktopActions={
          mode === 'editor' ? (
            <>
              <Button variant="secondary" size="sm" onClick={handleSave}>
                <Save className="h-3.5 w-3.5" />
                Save
              </Button>
              <Button variant="secondary" size="sm" onClick={handleCopy}>
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
              <Button variant="secondary" size="sm" onClick={handleDownload}>
                <Download className="h-3.5 w-3.5" />
                Download
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" size="sm" onClick={() => setHistory([])}>
                <Eraser className="h-3.5 w-3.5" />
                Clear Console
              </Button>
              <Button variant="danger" size="sm" onClick={exitSession}>
                <LogOut className="h-3.5 w-3.5" />
                Exit
              </Button>
            </>
          )
        }
        menuItems={
          mode === 'editor'
            ? [
                { label: 'Save script.py', icon: Save, onClick: handleSave },
                { label: 'Copy code', icon: Copy, onClick: handleCopy },
                { label: 'Download .py', icon: Download, onClick: handleDownload },
                {
                  label: 'Clear output',
                  icon: Trash2,
                  onClick: () => {
                    setScriptOutput('');
                    setScriptError('');
                  },
                },
              ]
            : [
                { label: 'Clear console', icon: Eraser, onClick: () => setHistory([]) },
                { label: 'Restart session', icon: RefreshCw, onClick: restartSession },
                { label: 'Exit to home', icon: LogOut, onClick: exitSession, danger: true },
              ]
        }
      />

      {/* Mode switcher bar */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-panel px-3 py-1.5">
        <Tabs
          size="xs"
          active={mode}
          onChange={setMode}
          tabs={[
            { id: 'editor', label: 'Script Editor', icon: Code2 },
            { id: 'repl', label: 'Interactive IDLE', icon: TerminalSquare },
          ]}
        />
        <span className="hidden sm:inline font-mono text-[11px] text-subtle">
          {mode === 'editor' ? 'script.py' : 'Persistent Python 3 session'}
        </span>
      </div>

      {mode === 'editor' ? (
        <>
          <main id="main-content" className="hidden lg:flex flex-1 min-h-0 overflow-hidden">
            <ResizableSplit
              initialRatio={0.6}
              left={
                <CodeEditorFrame language="python" value={code} onChange={setCode} />
              }
              right={
                <div className="flex h-full flex-col border-l border-border bg-surface">
                  <div className="flex h-11 shrink-0 items-center border-b border-border bg-panel px-2.5">
                    <Tabs tabs={scriptTabs} active={scriptTab} onChange={setScriptTab} size="xs" />
                  </div>
                  <div className="flex-1 min-h-0 overflow-hidden">{scriptPanelBody}</div>
                </div>
              }
            />
          </main>

          <div className="flex lg:hidden flex-1 min-h-0 flex-col overflow-hidden">
            <div className="flex-1 min-h-0">
              <CodeEditorFrame language="python" value={code} onChange={setCode} />
            </div>
            <BottomSheet
              tabs={scriptTabs}
              activeTab={scriptTab}
              onTabChange={setScriptTab}
              heightState={sheetHeight}
              onHeightChange={setSheetHeight}
            >
              {scriptPanelBody}
            </BottomSheet>
          </div>
        </>
      ) : (
        <main id="main-content" className="flex flex-1 min-h-0 flex-col bg-[#060a14] overflow-hidden">
          <div
            ref={outputRef}
            className="flex-1 overflow-y-auto px-3.5 py-3.5 sm:px-5 sm:py-4 font-mono text-xs sm:text-sm leading-7 text-slate-100"
          >
            {history.map((entry) => (
              <div key={entry.id} className="whitespace-pre-wrap break-words py-0.5">
                {entry.type === 'input' ? (
                  <span className="text-amber-400 select-none">&gt;&gt;&gt; </span>
                ) : null}
                <span
                  className={
                    entry.type === 'error'
                      ? 'text-rose-300'
                      : entry.type === 'system'
                        ? 'text-slate-400'
                        : entry.type === 'input'
                          ? 'text-sky-200'
                          : 'text-emerald-200'
                  }
                >
                  {entry.text}
                </span>
              </div>
            ))}
          </div>

          <div className="shrink-0 border-t border-white/10 bg-[#0b1120] px-3 py-2.5 sm:px-4 pb-safe">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void runLine();
              }}
              className="flex items-center gap-2"
            >
              <span className="select-none font-mono text-sm font-semibold text-amber-400">
                &gt;&gt;&gt;
              </span>
              <label htmlFor="python-idle-input" className="sr-only">
                Python REPL input
              </label>
              <input
                id="python-idle-input"
                ref={inputRef}
                value={line}
                onChange={(event) => setLine(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowUp' && cmdHistory.length > 0) {
                    event.preventDefault();
                    const nextIdx = Math.min(cmdHistory.length - 1, cmdIndex + 1);
                    setCmdIndex(nextIdx);
                    setLine(cmdHistory[nextIdx]);
                  } else if (event.key === 'ArrowDown' && cmdIndex >= 0) {
                    event.preventDefault();
                    const nextIdx = cmdIndex - 1;
                    setCmdIndex(nextIdx);
                    setLine(nextIdx < 0 ? '' : cmdHistory[nextIdx]);
                  }
                }}
                disabled={busy || connecting || !sessionId}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={connecting ? 'Connecting...' : 'Type Python statement...'}
                className="min-h-[42px] flex-1 bg-transparent font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={busy || connecting || !sessionId || !line.trim()}
                className="min-h-[40px] px-3"
                aria-label="Execute line"
              >
                <Send className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Run</span>
              </Button>
            </form>
          </div>
        </main>
      )}
    </div>
  );
}
