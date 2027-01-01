import { useCallback, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Eraser,
  LineChart,
  Maximize2,
  Play,
  RotateCcw,
  Sigma,
  Terminal,
} from 'lucide-react';
import ToolTopbar from '../components/ui/ToolTopbar';
import Button from '../components/ui/Button';
import Tabs from '../components/ui/Tabs';
import BottomSheet from '../components/ui/BottomSheet';
import ResizableSplit from '../components/ui/ResizableSplit';
import CodeEditorFrame from '../components/ui/CodeEditorFrame';
import Modal from '../components/ui/Modal';
import { useToast } from '../components/ui/ToastProvider';
import { apiUrl } from '../src/config';
import { copyToClipboard, downloadTextFile } from '../src/lib/fileActions';

const starterCode = `% MATLAB Lab (GNU Octave backend)
% Example: plot a damped signal

x = linspace(0, 4*pi, 200);
y = exp(-0.15*x) .* sin(3*x);

printf('Generated %d samples\\n', length(x));
plot(x, y, 'LineWidth', 2);
grid on;
title('Damped Sine Wave');
xlabel('x');
ylabel('y');`;

export default function OctaveLab() {
  const { toast } = useToast();
  const [code, setCode] = useState(starterCode);
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState('Ready. Write MATLAB/Octave code and click Run.');
  const [errorText, setErrorText] = useState('');
  const [plotUrl, setPlotUrl] = useState('');
  const [engineLabel, setEngineLabel] = useState('Waiting');
  const [activeTab, setActiveTab] = useState('output');
  const [sheetHeight, setSheetHeight] = useState('half');
  const [plotZoomOpen, setPlotZoomOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const statusTone = useMemo(() => {
    if (busy) return 'cyan';
    return errorText ? 'rose' : 'emerald';
  }, [busy, errorText]);

  const statusText = useMemo(() => {
    if (busy) return 'Running...';
    if (errorText) return 'Error';
    return engineLabel !== 'Waiting' ? `Engine: ${engineLabel}` : 'Ready';
  }, [busy, engineLabel, errorText]);

  const runCode = useCallback(async () => {
    if (!code.trim()) {
      setErrorText('Code is empty.');
      setOutput('');
      setPlotUrl('');
      setActiveTab('errors');
      return;
    }

    setBusy(true);
    setErrorText('');
    setOutput('Running GNU Octave...');
    setPlotUrl('');
    setActiveTab('output');
    if (sheetHeight === 'collapsed') setSheetHeight('half');

    try {
      const response = await fetch(apiUrl('/api/run-octave'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });

      const result = await response.json();
      setEngineLabel(result.engine || 'Unknown');

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Octave execution failed.');
      }

      setOutput(result.output?.trim() ? result.output : 'Execution finished with no console output.');
      setErrorText('');
      if (result.plotPath) {
        // Resolve relative backend plot paths through apiUrl() so production Pages + Render work properly.
        const resolvedPlot = apiUrl(result.plotPath);
        setPlotUrl(`${resolvedPlot}${resolvedPlot.includes('?') ? '&' : '?'}t=${Date.now()}`);
        setActiveTab('plot');
      }
    } catch (error) {
      setOutput('');
      setErrorText(error.message);
      setPlotUrl('');
      setActiveTab('errors');
    } finally {
      setBusy(false);
    }
  }, [code, sheetHeight]);

  const handleCopy = useCallback(async () => {
    if (await copyToClipboard(code)) {
      setCopied(true);
      toast('Octave script copied', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    }
  }, [code, toast]);

  const handleDownload = useCallback(() => {
    downloadTextFile('script.m', code);
    toast('Downloaded script.m', 'success');
  }, [code, toast]);

  const handleReset = useCallback(() => {
    setCode(starterCode);
    setOutput('Starter script restored.');
    setErrorText('');
    setPlotUrl('');
    toast('Restored damped sine wave example', 'info');
  }, [toast]);

  const clearAll = useCallback(() => {
    setCode('');
    setOutput('Editor cleared.');
    setErrorText('');
    setPlotUrl('');
    setEngineLabel('Waiting');
  }, []);

  const tabs = useMemo(
    () => [
      { id: 'output', label: 'Output', icon: Terminal },
      { id: 'plot', label: 'Plot', icon: LineChart, count: plotUrl ? 1 : 0 },
      { id: 'errors', label: 'Errors', icon: AlertTriangle, count: errorText ? 1 : 0, countTone: 'error' },
    ],
    [errorText, plotUrl]
  );

  const mobilePanelBody = (
    <div className="flex h-full flex-col bg-canvas/80 overflow-hidden">
      {activeTab === 'output' && (
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <pre className="min-h-[120px] whitespace-pre-wrap break-words rounded-xl border border-border bg-[#060a14] p-3.5 font-mono text-xs sm:text-sm leading-relaxed text-emerald-300">
            {output || 'No console output.'}
          </pre>
        </div>
      )}
      {activeTab === 'plot' && (
        <div className="flex flex-1 items-center justify-center overflow-auto p-3">
          {plotUrl ? (
            <div className="relative w-full">
              <img
                src={plotUrl}
                alt="Generated GNU Octave plot"
                className="w-full max-h-full rounded-xl border border-border bg-white object-contain"
              />
              <button
                type="button"
                onClick={() => setPlotZoomOpen(true)}
                className="absolute top-2 right-2 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-black/70 text-white hover:bg-black/90 transition"
                aria-label="Expand plot"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted">
              Run a script that calls <code className="text-sky-400">plot()</code> to render a figure here.
            </p>
          )}
        </div>
      )}
      {activeTab === 'errors' && (
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {errorText ? (
            <div className="rounded-xl border border-rose-500/35 bg-rose-950/35 p-3.5">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-rose-300">Octave Error</p>
              <pre className="whitespace-pre-wrap break-words font-mono text-xs text-rose-100">{errorText}</pre>
            </div>
          ) : (
            <div className="flex h-full min-h-[120px] flex-col items-center justify-center rounded-xl border border-dashed border-border text-center p-6">
              <Check className="h-5 w-5 text-emerald-400 mb-2" />
              <p className="text-sm font-medium text-foreground">No Octave errors</p>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="ide-shell">
      <ToolTopbar
        title="MATLAB Lab"
        subtitle="GNU Octave Scientific Computing"
        icon={Sigma}
        iconClassName="text-cyan-400"
        status={statusText}
        statusTone={statusTone}
        statusPulse={busy}
        primaryAction={
          <Button variant="primary" size="sm" loading={busy} onClick={runCode} className="min-h-[38px] px-3.5">
            {!busy ? <Play className="h-3.5 w-3.5 fill-current" /> : null}
            <span>Run</span>
          </Button>
        }
        desktopActions={
          <>
            <Button variant="secondary" size="sm" onClick={handleCopy}>
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button variant="secondary" size="sm" onClick={handleDownload}>
              <Download className="h-3.5 w-3.5" />
              Download
            </Button>
            <Button variant="secondary" size="sm" onClick={handleReset} disabled={busy}>
              <RotateCcw className="h-3.5 w-3.5" />
              Example
            </Button>
            <Button variant="ghost" size="sm" onClick={clearAll} disabled={busy}>
              <Eraser className="h-3.5 w-3.5" />
              Clear
            </Button>
          </>
        }
        menuItems={[
          { label: 'Copy script', icon: Copy, onClick: handleCopy },
          { label: 'Download script.m', icon: Download, onClick: handleDownload },
          { label: 'Load example', icon: RotateCcw, onClick: handleReset },
          { label: 'Clear all', icon: Eraser, onClick: clearAll, danger: true },
        ]}
      />

      {/* Desktop split: Editor left, Console + Plot stacked right */}
      <main id="main-content" className="hidden lg:flex flex-1 min-h-0 overflow-hidden">
        <ResizableSplit
          initialRatio={0.54}
          left={
            <div className="flex h-full flex-col">
              <div className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-panel px-4 text-xs font-mono text-muted">
                <span>script.m</span>
                <span className="text-subtle">Engine: {engineLabel}</span>
              </div>
              <div className="flex-1 min-h-0">
                <CodeEditorFrame language="matlab" value={code} onChange={setCode} wordWrap="on" />
              </div>
            </div>
          }
          right={
            <div className="flex h-full flex-col border-l border-border bg-surface overflow-hidden">
              <div className="flex h-[42%] flex-col border-b border-border min-h-0">
                <div className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-panel px-4 text-xs font-semibold uppercase tracking-wider text-muted">
                  <span>Output Console</span>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                  {errorText ? (
                    <div className="rounded-xl border border-rose-500/35 bg-rose-950/35 p-3.5">
                      <p className="mb-1 text-xs font-semibold text-rose-300">Octave Error</p>
                      <pre className="whitespace-pre-wrap break-words font-mono text-xs text-rose-100">
                        {errorText}
                      </pre>
                    </div>
                  ) : (
                    <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-emerald-300">
                      {output}
                    </pre>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col min-h-0">
                <div className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-panel px-4 text-xs font-semibold uppercase tracking-wider text-muted">
                  <span>Plot Preview</span>
                  {plotUrl ? (
                    <button
                      type="button"
                      onClick={() => setPlotZoomOpen(true)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium normal-case text-sky-400 hover:bg-elevated transition"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      Fullscreen
                    </button>
                  ) : null}
                </div>
                <div className="flex flex-1 items-center justify-center overflow-auto bg-[#060a14] p-4">
                  {plotUrl ? (
                    <img
                      src={plotUrl}
                      alt="Generated GNU Octave plot"
                      className="max-h-full max-w-full rounded-xl border border-border bg-white object-contain"
                    />
                  ) : (
                    <p className="text-center text-sm text-subtle">
                      Run a script that creates a figure to render plot output here.
                    </p>
                  )}
                </div>
              </div>
            </div>
          }
        />
      </main>

      {/* Mobile layout */}
      <div className="flex lg:hidden flex-1 min-h-0 flex-col overflow-hidden">
        <div className="flex-1 min-h-0">
          <CodeEditorFrame language="matlab" value={code} onChange={setCode} wordWrap="on" />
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

      <Modal
        open={plotZoomOpen}
        onClose={() => setPlotZoomOpen(false)}
        title="GNU Octave Figure"
        maxWidth="max-w-4xl"
      >
        {plotUrl ? (
          <img
            src={plotUrl}
            alt="Expanded GNU Octave plot"
            className="w-full rounded-xl border border-border bg-white object-contain"
          />
        ) : null}
      </Modal>
    </div>
  );
}
