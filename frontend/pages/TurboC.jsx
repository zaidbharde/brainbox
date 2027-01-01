import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Braces,
  Check,
  Copy,
  Download,
  Monitor,
  MonitorCog,
  Play,
  RotateCcw,
  Save,
  Terminal,
} from 'lucide-react';
import ToolTopbar from '../components/ui/ToolTopbar';
import Button from '../components/ui/Button';
import Tabs from '../components/ui/Tabs';
import BottomSheet from '../components/ui/BottomSheet';
import ResizableSplit from '../components/ui/ResizableSplit';
import CodeEditorFrame from '../components/ui/CodeEditorFrame';
import { useToast } from '../components/ui/ToastProvider';
import { apiUrl } from '../src/config';
import { copyToClipboard, downloadTextFile, saveCodeFile } from '../src/lib/fileActions';
import {
  clearGraphicsCanvas,
  detectGraphicsCode,
  graphicsCanvasSize,
  renderGraphicsProgram,
} from '../src/lib/turboGraphics';

const turboStarterCode = `#include <graphics.h>
#include <conio.h>
#include <dos.h>

int main() {
  int gd = DETECT, gm;
  int i;

  initgraph(&gd, &gm, "");

  for (i = 50; i <= 500; i += 5) {
    cleardevice();
    setcolor(YELLOW);
    circle(i, 210, 30);
    delay(35);
  }

  setcolor(WHITE);
  rectangle(80, 120, 280, 300);
  setfillstyle(SOLID_FILL, LIGHTCYAN);
  floodfill(120, 200, WHITE);

  outtextxy(305, 210, "Turbo C++ graphics + animation working");
  getch();
  closegraph();
  return 0;
}`;

function stripAnsi(text = '') {
  return text.replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, '');
}

export default function TurboC() {
  const { toast } = useToast();
  const [code, setCode] = useState(turboStarterCode);
  const [stdinText, setStdinText] = useState('');
  const [output, setOutput] = useState('Ready. Write Turbo C++ graphics or console code and click Run.');
  const [running, setRunning] = useState(false);
  const [runMode, setRunMode] = useState('idle');
  const [compiler, setCompiler] = useState('auto');
  const [activeTab, setActiveTab] = useState('screen');
  const [sheetHeight, setSheetHeight] = useState('half');
  const [copied, setCopied] = useState(false);
  const screenCanvasRef = useRef(null);
  const mobileCanvasRef = useRef(null);
  const runTokenRef = useRef(0);

  useEffect(() => {
    clearGraphicsCanvas(screenCanvasRef.current, '#000000');
    clearGraphicsCanvas(mobileCanvasRef.current, '#000000');
    return () => {
      runTokenRef.current += 1;
    };
  }, []);

  const getActiveCanvas = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      return screenCanvasRef.current || mobileCanvasRef.current;
    }
    return mobileCanvasRef.current || screenCanvasRef.current;
  }, []);

  const runCode = useCallback(async () => {
    if (!code.trim()) {
      setOutput('[error] Code is empty.');
      setActiveTab('output');
      return;
    }

    const token = runTokenRef.current + 1;
    runTokenRef.current = token;
    setRunning(true);
    setOutput('Running code...');
    if (sheetHeight === 'collapsed') setSheetHeight('half');

    try {
      const useGraphics = compiler === 'bgi' || (compiler === 'auto' && detectGraphicsCode(code));

      if (useGraphics) {
        setRunMode('graphics');
        setActiveTab('screen');
        // Allow canvas element to mount before rendering
        await new Promise((resolve) => window.requestAnimationFrame(resolve));
        const targetCanvas = getActiveCanvas();
        const result = await renderGraphicsProgram(
          code,
          targetCanvas,
          () => runTokenRef.current !== token
        );
        if (runTokenRef.current !== token || result.cancelled) return;
        setOutput(result.message);
        return;
      }

      const response = await fetch(apiUrl('/api/compile'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: compiler === 'c' ? 'c' : 'cpp',
          code,
          stdin: stdinText ? `${stdinText.replace(/\n$/, '')}\n` : '',
        }),
      });
      const result = await response.json();
      if (!response.ok && !result.error && !result.output) {
        throw new Error('C++ execution failed');
      }
      if (runTokenRef.current !== token) return;

      const composed = [result.output?.trim() || '', result.error?.trim() || '']
        .filter(Boolean)
        .join('\n');
      setRunMode('cpp');
      setActiveTab('output');
      setOutput(stripAnsi(composed) || '[ok] Program ran successfully with no output.');
      clearGraphicsCanvas(screenCanvasRef.current, '#000000');
      clearGraphicsCanvas(mobileCanvasRef.current, '#000000');
    } catch (error) {
      if (runTokenRef.current !== token) return;
      setActiveTab('output');
      setOutput(`[error] ${error.message}`);
    } finally {
      if (runTokenRef.current === token) setRunning(false);
    }
  }, [code, compiler, getActiveCanvas, sheetHeight, stdinText]);

  const resetWorkspace = useCallback(() => {
    runTokenRef.current += 1;
    setRunning(false);
    setCode(turboStarterCode);
    setOutput('Reset complete. Turbo BGI starter restored.');
    setRunMode('idle');
    clearGraphicsCanvas(screenCanvasRef.current, '#000000');
    clearGraphicsCanvas(mobileCanvasRef.current, '#000000');
    toast('Restored Turbo C++ starter code', 'info');
  }, [toast]);

  const handleSave = useCallback(async () => {
    const ext = compiler === 'c' ? '.c' : '.cpp';
    const result = await saveCodeFile({
      filename: `turbo_program${ext}`,
      content: code,
      extension: ext,
      description: 'C/C++ source file',
    });
    if (result.ok) toast(`Saved ${result.filename}`, 'success');
  }, [code, compiler, toast]);

  const handleDownload = useCallback(() => {
    const ext = compiler === 'c' ? '.c' : '.cpp';
    downloadTextFile(`turbo_program${ext}`, code);
    toast(`Downloaded turbo_program${ext}`, 'success');
  }, [code, compiler, toast]);

  const handleCopy = useCallback(async () => {
    if (await copyToClipboard(code)) {
      setCopied(true);
      toast('Code copied to clipboard', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    }
  }, [code, toast]);

  const modeLabel = useMemo(() => {
    if (running) return 'Running...';
    if (runMode === 'graphics') return 'BGI Graphics';
    if (runMode === 'cpp') return 'C/C++ Console';
    return 'Ready';
  }, [runMode, running]);

  const tabs = useMemo(
    () => [
      { id: 'screen', label: 'Screen', icon: Monitor },
      { id: 'output', label: 'Output', icon: Terminal },
      { id: 'input', label: 'Input', icon: Braces },
    ],
    []
  );

  const mobilePanelBody = (
    <div className="flex h-full flex-col bg-canvas/80 overflow-hidden">
      <div className={activeTab === 'screen' ? 'flex flex-1 items-center justify-center bg-black p-2.5 overflow-hidden' : 'hidden'}>
        <canvas
          ref={mobileCanvasRef}
          width={graphicsCanvasSize.width}
          height={graphicsCanvasSize.height}
          className="max-h-full max-w-full rounded-lg border border-cyan-400/25 bg-black object-contain"
        />
      </div>

      {activeTab === 'output' && (
        <div className="flex-1 overflow-y-auto p-3">
          <pre
            className={`min-h-[100px] whitespace-pre-wrap break-words rounded-xl border p-3 font-mono text-xs leading-relaxed ${
              output.startsWith('[error]')
                ? 'border-rose-500/35 bg-rose-950/35 text-rose-200'
                : 'border-border bg-[#060a14] text-emerald-300'
            }`}
          >
            {output}
          </pre>
        </div>
      )}

      {activeTab === 'input' && (
        <div className="flex flex-1 flex-col gap-2 p-3 overflow-y-auto">
          <p className="text-xs font-semibold text-foreground">Standard Input (Console C/C++ mode)</p>
          <textarea
            value={stdinText}
            onChange={(event) => setStdinText(event.target.value)}
            placeholder="One input per line..."
            spellCheck={false}
            className="flex-1 min-h-[100px] w-full resize-none rounded-xl border border-border bg-[#060a14] p-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
          />
        </div>
      )}
    </div>
  );

  return (
    <div className="ide-shell">
      <ToolTopbar
        title="Turbo C++ Lab"
        subtitle="BGI Graphics & C/C++ Compiler"
        icon={MonitorCog}
        iconClassName="text-fuchsia-400"
        status={modeLabel}
        statusTone={running ? 'cyan' : output.startsWith('[error]') ? 'rose' : 'emerald'}
        statusPulse={running}
        leftSlot={
          <select
            aria-label="Compiler mode"
            value={compiler}
            onChange={(event) => setCompiler(event.target.value)}
            className="h-9 rounded-lg border border-border bg-elevated px-2.5 text-xs font-medium text-foreground focus:border-sky-400 focus:outline-none"
          >
            <option value="auto">Auto (BGI / C++)</option>
            <option value="bgi">BGI Graphics</option>
            <option value="cpp">G++ (C++)</option>
            <option value="c">GCC (C)</option>
          </select>
        }
        primaryAction={
          <Button variant="primary" size="sm" loading={running} onClick={runCode} className="min-h-[38px] px-3.5">
            {!running ? <Play className="h-3.5 w-3.5 fill-current" /> : null}
            <span>Run</span>
          </Button>
        }
        desktopActions={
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
            <Button variant="ghost" size="sm" onClick={resetWorkspace} disabled={running}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          </>
        }
        menuItems={[
          { label: 'Save file', icon: Save, onClick: handleSave },
          { label: 'Copy code', icon: Copy, onClick: handleCopy },
          { label: 'Download source', icon: Download, onClick: handleDownload },
          { label: 'Reset starter', icon: RotateCcw, onClick: resetWorkspace, danger: true },
        ]}
      />

      {/* Mobile compiler selector strip */}
      <div className="flex sm:hidden shrink-0 items-center justify-between gap-2 border-b border-border bg-panel px-2.5 py-1.5">
        <select
          aria-label="Compiler mode"
          value={compiler}
          onChange={(event) => setCompiler(event.target.value)}
          className="h-9 rounded-lg border border-border-strong bg-elevated px-2.5 text-xs font-semibold text-foreground"
          style={{ height: '36px', paddingTop: 0, paddingBottom: 0, lineHeight: '36px' }}
        >
          <option value="auto">Auto (BGI / C++)</option>
          <option value="bgi">BGI Graphics</option>
          <option value="cpp">G++ (C++)</option>
          <option value="c">GCC (C)</option>
        </select>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 text-xs text-muted"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy
          </button>
          <button
            type="button"
            onClick={resetWorkspace}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-elevated px-2.5 text-xs text-muted"
            aria-label="Reset"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Desktop split */}
      <main id="main-content" className="hidden lg:flex flex-1 min-h-0 overflow-hidden">
        <ResizableSplit
          initialRatio={0.52}
          left={
            <div className="flex h-full flex-col">
              <div className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-panel px-4 text-xs font-mono text-muted">
                <span>{compiler === 'c' ? 'program.c' : 'program.cpp'}</span>
                <span className="text-subtle">BGI graphics.h emulator + GCC/G++</span>
              </div>
              <div className="flex-1 min-h-0">
                <CodeEditorFrame
                  language={compiler === 'c' ? 'c' : 'cpp'}
                  value={code}
                  onChange={setCode}
                  wordWrap="on"
                />
              </div>
            </div>
          }
          right={
            <div className="flex h-full flex-col border-l border-border bg-surface overflow-hidden">
              <div className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-panel px-4 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                <span>Turbo Screen (640×420)</span>
                <span className="font-mono text-[11px] normal-case text-subtle">{modeLabel}</span>
              </div>
              <div className="flex flex-1 items-center justify-center bg-black p-4 min-h-0">
                <canvas
                  ref={screenCanvasRef}
                  width={graphicsCanvasSize.width}
                  height={graphicsCanvasSize.height}
                  className="max-h-full max-w-full rounded-lg border border-cyan-400/25 bg-black object-contain"
                />
              </div>

              <div className="grid h-[34%] shrink-0 grid-cols-[1fr_200px] border-t border-border bg-[#060a14] min-h-[150px]">
                <div className="flex flex-col overflow-hidden border-r border-border">
                  <div className="px-3 py-1.5 border-b border-border/70 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    Output
                  </div>
                  <pre
                    className={`flex-1 overflow-y-auto whitespace-pre-wrap break-words p-3 font-mono text-xs leading-relaxed ${
                      output.startsWith('[error]') ? 'text-rose-300' : 'text-emerald-300'
                    }`}
                  >
                    {output}
                  </pre>
                </div>
                <div className="flex flex-col overflow-hidden">
                  <div className="px-3 py-1.5 border-b border-border/70 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    Input (stdin)
                  </div>
                  <textarea
                    value={stdinText}
                    onChange={(event) => setStdinText(event.target.value)}
                    placeholder="Optional console stdin..."
                    spellCheck={false}
                    className="flex-1 resize-none bg-transparent p-2.5 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          }
        />
      </main>

      {/* Mobile layout */}
      <div className="flex lg:hidden flex-1 min-h-0 flex-col overflow-hidden">
        <div className="flex-1 min-h-0">
          <CodeEditorFrame
            language={compiler === 'c' ? 'c' : 'cpp'}
            value={code}
            onChange={setCode}
            wordWrap="on"
          />
        </div>
        <BottomSheet
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          heightState={sheetHeight}
          onHeightChange={setSheetHeight}
        >
          {mobilePanelBody}
        </BottomSheet>
      </div>
    </div>
  );
}
