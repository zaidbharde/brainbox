import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Copy,
  Database,
  Eraser,
  Play,
  RotateCcw,
  Search,
  Table2,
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
import { copyToClipboard } from '../src/lib/fileActions';

const starterSql = `-- SQL Lab (MySQL-Compatible Mode)
-- Start with CREATE TABLE, then INSERT and SELECT.

CREATE TABLE IF NOT EXISTS students (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  semester INT NOT NULL
);

DELETE FROM students;

INSERT INTO students (name, semester) VALUES
  ('Aarav', 3),
  ('Maya', 5),
  ('Noah', 1);

SELECT * FROM students;`;

const HISTORY_KEY = 'brainbox-sql-history';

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

function splitStatements(sql) {
  return (sql || '')
    .split(';')
    .map((item) => item.trim())
    .filter(Boolean);
}

function estimateInsertedRows(sql) {
  const valuesIndex = sql.toLowerCase().indexOf('values');
  if (valuesIndex === -1) return null;
  const valuesPart = sql.slice(valuesIndex + 'values'.length);
  const tupleCount = (valuesPart.match(/\([^)]*\)/g) || []).length;
  return tupleCount > 0 ? tupleCount : null;
}

function describeStatementSuccess(statement, isLast, hasTableResult) {
  const text = statement.trim();
  const lower = text.toLowerCase();
  if (lower.startsWith('create table')) return 'Table created';
  if (lower.startsWith('insert')) {
    const rowEstimate = estimateInsertedRows(text);
    return rowEstimate ? `${rowEstimate} rows inserted` : 'Rows inserted';
  }
  if (lower.startsWith('update')) return 'Rows updated';
  if (lower.startsWith('delete')) return 'Rows deleted';
  if (lower.startsWith('drop')) return 'Object dropped';
  if (lower.startsWith('select') || lower.startsWith('with')) {
    return hasTableResult && isLast ? 'Result shown' : 'Query executed';
  }
  return 'Statement executed';
}

function getFriendlyErrorHint(rawError = '') {
  const text = rawError.toLowerCase();
  if (/syntax error|parse error|near .*syntax/i.test(rawError)) return 'Check commas, brackets, or quotes.';
  if (/no such table/i.test(text)) return 'Create the table before querying.';
  if (/columns but .* values were supplied/i.test(text)) return 'Column count does not match values.';
  if (/no such column/i.test(text)) return 'Check column names in your query.';
  return 'Review the SQL statement and table/column names, then try again.';
}

export default function SqlLab() {
  const { toast } = useToast();
  const [query, setQuery] = useState(starterSql);
  const [busy, setBusy] = useState(false);
  const [executionMs, setExecutionMs] = useState(null);
  const [statementFeedback, setStatementFeedback] = useState([]);
  const [history, setHistory] = useState(loadHistory);
  const [activeTab, setActiveTab] = useState('results');
  const [sheetHeight, setSheetHeight] = useState('half');
  const [describeModalOpen, setDescribeModalOpen] = useState(false);
  const [describeTableName, setDescribeTableName] = useState('');
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [result, setResult] = useState({
    success: true,
    kind: 'message',
    columns: [],
    rows: [],
    message: 'Ready. Run SQL statements in MySQL-compatible mode.',
    error: '',
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 20)));
    } catch {
      // ignore storage errors
    }
  }, [history]);

  const recordHistory = useCallback((sql, ok, ms) => {
    const trimmed = sql.trim();
    if (!trimmed) return;
    setHistory((prev) =>
      [
        {
          id: `${Date.now()}`,
          sql: trimmed,
          ok,
          ms,
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev,
      ].slice(0, 20)
    );
  }, []);

  const runQuery = useCallback(
    async (sql) => {
      setBusy(true);
      setExecutionMs(null);
      if (sheetHeight === 'collapsed') setSheetHeight('half');
      const startedAt = performance.now();
      try {
        const response = await fetch(apiUrl('/api/sql-lab/query'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: sql }),
        });
        const payload = await response.json();
        const ms = Math.round(performance.now() - startedAt);
        setExecutionMs(ms);
        setResult(payload);
        recordHistory(sql, Boolean(payload.success), ms);

        const statements = splitStatements(sql);
        if (payload.success && statements.length > 1) {
          setStatementFeedback(
            statements.map((statement, index) => ({
              id: `${index + 1}-${statement.slice(0, 24)}`,
              title: `Statement ${index + 1}`,
              detail: describeStatementSuccess(statement, index === statements.length - 1, payload.kind === 'table'),
            }))
          );
        } else {
          setStatementFeedback([]);
        }
        setActiveTab(payload.error ? 'errors' : 'results');
      } catch (error) {
        const ms = Math.round(performance.now() - startedAt);
        setExecutionMs(ms);
        setStatementFeedback([]);
        setResult({ success: false, kind: 'message', columns: [], rows: [], message: '', error: error.message });
        recordHistory(sql, false, ms);
        setActiveTab('errors');
      } finally {
        setBusy(false);
      }
    },
    [recordHistory, sheetHeight]
  );

  const onRun = useCallback(() => runQuery(query), [query, runQuery]);

  const onShowTables = useCallback(async () => {
    setBusy(true);
    setExecutionMs(null);
    setStatementFeedback([]);
    if (sheetHeight === 'collapsed') setSheetHeight('half');
    const startedAt = performance.now();
    try {
      const response = await fetch(apiUrl('/api/sql-lab/tables'));
      const payload = await response.json();
      setResult(payload);
      setExecutionMs(Math.round(performance.now() - startedAt));
      setActiveTab(payload.error ? 'errors' : 'results');
    } catch (error) {
      setResult({ success: false, kind: 'message', columns: [], rows: [], message: '', error: error.message });
      setExecutionMs(Math.round(performance.now() - startedAt));
      setActiveTab('errors');
    } finally {
      setBusy(false);
    }
  }, [sheetHeight]);

  const onDescribeSubmit = useCallback(async () => {
    const table = describeTableName.trim();
    if (!table) return;
    setDescribeModalOpen(false);
    setBusy(true);
    setExecutionMs(null);
    setStatementFeedback([]);
    if (sheetHeight === 'collapsed') setSheetHeight('half');
    const startedAt = performance.now();
    try {
      const response = await fetch(apiUrl(`/api/sql-lab/describe/${encodeURIComponent(table)}`));
      const payload = await response.json();
      setResult(payload);
      setExecutionMs(Math.round(performance.now() - startedAt));
      setActiveTab(payload.error ? 'errors' : 'results');
    } catch (error) {
      setResult({ success: false, kind: 'message', columns: [], rows: [], message: '', error: error.message });
      setExecutionMs(Math.round(performance.now() - startedAt));
      setActiveTab('errors');
    } finally {
      setBusy(false);
    }
  }, [describeTableName, sheetHeight]);

  const onResetConfirm = useCallback(async () => {
    setResetModalOpen(false);
    setBusy(true);
    setExecutionMs(null);
    setStatementFeedback([]);
    const startedAt = performance.now();
    try {
      const response = await fetch(apiUrl('/api/sql-lab/reset'), { method: 'POST' });
      const payload = await response.json();
      setResult(payload);
      setExecutionMs(Math.round(performance.now() - startedAt));
      toast('SQL Lab database reset', 'info');
      setActiveTab('results');
    } catch (error) {
      setResult({ success: false, kind: 'message', columns: [], rows: [], message: '', error: error.message });
      setExecutionMs(Math.round(performance.now() - startedAt));
      setActiveTab('errors');
    } finally {
      setBusy(false);
    }
  }, [toast]);

  const onCopyQuery = useCallback(async () => {
    if (await copyToClipboard(query)) toast('SQL query copied', 'success');
  }, [query, toast]);

  const onCopyCsv = useCallback(async () => {
    if (result.kind !== 'table' || result.columns.length === 0) return;
    const header = result.columns.join('\t');
    const body = result.rows
      .map((row) => result.columns.map((c) => (row[c] === null ? 'NULL' : String(row[c]))).join('\t'))
      .join('\n');
    if (await copyToClipboard(`${header}\n${body}`)) toast('Result rows copied', 'success');
  }, [result, toast]);

  const onClear = useCallback(() => {
    setQuery('');
    setExecutionMs(null);
    setStatementFeedback([]);
    setResult({ success: true, kind: 'message', columns: [], rows: [], message: 'Editor cleared.', error: '' });
  }, []);

  const tabs = useMemo(
    () => [
      { id: 'results', label: 'Results', icon: Table2, count: result.kind === 'table' ? result.rows.length : 0 },
      { id: 'errors', label: 'Errors', icon: AlertTriangle, count: result.error ? 1 : 0, countTone: 'error' },
      { id: 'history', label: 'History', icon: Clock, count: history.length },
    ],
    [history.length, result.error, result.kind, result.rows.length]
  );

  const panelBody = (
    <div className="flex h-full flex-col bg-canvas/80 overflow-hidden">
      {activeTab === 'results' && (
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
          {statementFeedback.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {statementFeedback.map((item) => (
                <Badge key={item.id} tone="emerald">
                  {item.title}: {item.detail}
                </Badge>
              ))}
            </div>
          ) : null}

          {result.message ? (
            <p className="rounded-xl border border-border bg-panel px-3 py-2 text-xs sm:text-sm text-foreground">
              {result.message}
            </p>
          ) : null}

          {result.kind === 'table' ? (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-subtle">
                <div className="flex items-center gap-3">
                  <span>{result.rows.length} rows</span>
                  <span>{executionMs ?? 0} ms</span>
                </div>
                {result.columns.length > 0 ? (
                  <button
                    type="button"
                    onClick={onCopyCsv}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-elevated hover:text-foreground transition"
                  >
                    <Copy className="h-3 w-3" />
                    Copy table
                  </button>
                ) : null}
              </div>

              {result.columns.length === 0 ? (
                <p className="text-sm text-muted">No rows returned.</p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border bg-surface">
                  <table className="min-w-full border-collapse text-xs sm:text-sm">
                    <thead className="sticky top-0 bg-elevated text-left">
                      <tr>
                        {result.columns.map((column) => (
                          <th
                            key={column}
                            className="whitespace-nowrap border-b border-border px-3 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-sky-400"
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.rows.map((row, idx) => (
                        <tr
                          key={`row-${idx}`}
                          className="odd:bg-transparent even:bg-panel/50 hover:bg-sky-500/5 transition"
                        >
                          {result.columns.map((column) => (
                            <td
                              key={`${idx}-${column}`}
                              className="whitespace-nowrap border-b border-border/60 px-3 py-2 font-mono text-xs text-foreground"
                            >
                              {row[column] === null ? (
                                <span className="italic text-subtle">NULL</span>
                              ) : (
                                String(row[column])
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {activeTab === 'errors' && (
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {result.error ? (
            <div className="rounded-xl border border-rose-500/35 bg-rose-950/35 p-3.5 space-y-2">
              <p className="text-sm font-semibold text-rose-200">{getFriendlyErrorHint(result.error)}</p>
              <pre className="whitespace-pre-wrap break-words font-mono text-xs text-rose-100/90">
                {result.error}
              </pre>
            </div>
          ) : (
            <div className="flex h-full min-h-[120px] flex-col items-center justify-center rounded-xl border border-dashed border-border text-center p-6">
              <Check className="h-5 w-5 text-emerald-400 mb-2" />
              <p className="text-sm font-medium text-foreground">No SQL errors</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-foreground">Query History</p>
            {history.length > 0 ? (
              <Button variant="ghost" size="xs" onClick={() => setHistory([])}>
                Clear
              </Button>
            ) : null}
          </div>
          {history.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted">
              Executed queries will be saved here.
            </p>
          ) : (
            history.map((entry) => (
              <div key={entry.id} className="rounded-xl border border-border bg-panel p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone={entry.ok ? 'emerald' : 'rose'}>{entry.ok ? 'OK' : 'ERR'}</Badge>
                    <span className="font-mono text-[11px] text-subtle">
                      {entry.timestamp} · {entry.ms}ms
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => {
                      setQuery(entry.sql);
                      toast('Loaded query into editor', 'info');
                    }}
                  >
                    Load
                  </Button>
                </div>
                <pre className="truncate font-mono text-[11px] text-muted">{entry.sql}</pre>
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
        title="SQL Lab"
        subtitle="SQLite · MySQL-Compatible Mode"
        icon={Database}
        iconClassName="text-blue-400"
        status={busy ? 'Running...' : result.success ? 'SQLite Runtime' : 'Error'}
        statusTone={busy ? 'cyan' : result.success ? 'emerald' : 'rose'}
        statusPulse={busy}
        primaryAction={
          <Button variant="primary" size="sm" loading={busy} onClick={onRun} className="min-h-[38px] px-3.5">
            {!busy ? <Play className="h-3.5 w-3.5 fill-current" /> : null}
            <span>Run</span>
          </Button>
        }
        desktopActions={
          <>
            <Button variant="secondary" size="sm" onClick={onShowTables} disabled={busy}>
              <Table2 className="h-3.5 w-3.5" />
              Tables
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setDescribeModalOpen(true)} disabled={busy}>
              <Search className="h-3.5 w-3.5" />
              Describe
            </Button>
            <Button variant="secondary" size="sm" onClick={onCopyQuery}>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </Button>
            <Button variant="secondary" size="sm" onClick={onClear}>
              <Eraser className="h-3.5 w-3.5" />
              Clear
            </Button>
            <Button variant="danger" size="sm" onClick={() => setResetModalOpen(true)} disabled={busy}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset DB
            </Button>
          </>
        }
        menuItems={[
          { label: 'Show tables', icon: Table2, onClick: onShowTables },
          { label: 'Describe table', icon: Search, onClick: () => setDescribeModalOpen(true) },
          { label: 'Copy query', icon: Copy, onClick: onCopyQuery },
          { label: 'Clear editor', icon: Eraser, onClick: onClear },
          { label: 'Reset database', icon: RotateCcw, onClick: () => setResetModalOpen(true), danger: true },
        ]}
      />

      {/* Mobile quick SQL actions */}
      <div className="flex lg:hidden shrink-0 items-center gap-1.5 border-b border-border bg-panel px-2.5 py-1.5 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={onShowTables}
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 text-xs font-medium text-foreground"
        >
          <Table2 className="h-3.5 w-3.5 text-blue-400" />
          Tables
        </button>
        <button
          type="button"
          onClick={() => setDescribeModalOpen(true)}
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 text-xs font-medium text-muted"
        >
          <Search className="h-3.5 w-3.5" />
          Describe
        </button>
        <button
          type="button"
          onClick={onCopyQuery}
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 text-xs font-medium text-muted"
        >
          <Copy className="h-3.5 w-3.5" />
          Copy
        </button>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 text-xs font-medium text-muted"
        >
          <Eraser className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      {/* Desktop split */}
      <main id="main-content" className="hidden lg:flex flex-1 min-h-0 overflow-hidden">
        <ResizableSplit
          initialRatio={0.5}
          left={
            <div className="flex h-full flex-col">
              <div className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-panel px-4 text-xs font-mono text-muted">
                <span>query.sql</span>
                <span className="text-subtle">MySQL-compatible syntax · SQLite backend</span>
              </div>
              <div className="flex-1 min-h-0">
                <CodeEditorFrame language="sql" value={query} onChange={setQuery} wordWrap="on" />
              </div>
            </div>
          }
          right={
            <div className="flex h-full flex-col border-l border-border bg-surface">
              <div className="flex h-11 shrink-0 items-center border-b border-border bg-panel px-2.5">
                <Tabs tabs={tabs} active={activeTab} onChange={setActiveTab} size="xs" />
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">{panelBody}</div>
            </div>
          }
        />
      </main>

      {/* Mobile layout */}
      <div className="flex lg:hidden flex-1 min-h-0 flex-col overflow-hidden">
        <div className="flex-1 min-h-0">
          <CodeEditorFrame language="sql" value={query} onChange={setQuery} wordWrap="on" />
        </div>
        <BottomSheet
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          heightState={sheetHeight}
          onHeightChange={setSheetHeight}
        >
          {panelBody}
        </BottomSheet>
      </div>

      <Modal
        open={describeModalOpen}
        onClose={() => setDescribeModalOpen(false)}
        title="Describe Table"
        description="Inspect the column schema of an existing table."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDescribeModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={onDescribeSubmit} disabled={!describeTableName.trim()}>
              Describe
            </Button>
          </>
        }
      >
        <input
          value={describeTableName}
          onChange={(event) => setDescribeTableName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') void onDescribeSubmit();
          }}
          placeholder="e.g. students"
          autoFocus
          className="h-11 w-full rounded-xl border border-border-strong bg-elevated px-3.5 font-mono text-sm text-foreground focus:border-sky-400 focus:outline-none"
        />
      </Modal>

      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset SQL Lab database?"
        description="This permanently deletes all tables and data in the SQL Lab SQLite database."
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={onResetConfirm}>
              Reset Database
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          You can recreate your tables immediately by re-running the starter script.
        </p>
      </Modal>
    </div>
  );
}
