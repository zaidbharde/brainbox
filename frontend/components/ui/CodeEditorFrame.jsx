import { Suspense, lazy } from 'react';
import { Loader2 } from 'lucide-react';
import { useTheme } from '../../src/context/ThemeContext';

const MonacoEditor = lazy(() => import('@monaco-editor/react'));

function EditorSkeleton() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#080d19] text-muted">
      <Loader2 className="h-5 w-5 animate-spin text-sky-400" />
      <span className="text-xs font-mono tracking-wide">Loading editor...</span>
    </div>
  );
}

export default function CodeEditorFrame({
  language,
  value,
  onChange,
  readOnly = false,
  fontSize,
  wordWrap = 'off',
  options = {},
  className = '',
}) {
  const { monacoTheme } = useTheme();
  const isCompact = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <div className={`h-full w-full min-h-[180px] overflow-hidden ${className}`}>
      <Suspense fallback={<EditorSkeleton />}>
        <MonacoEditor
          height="100%"
          language={language}
          value={value}
          theme={monacoTheme}
          loading={<EditorSkeleton />}
          onChange={(nextValue) => onChange?.(nextValue ?? '')}
          options={{
            minimap: { enabled: false },
            fontFamily: '"JetBrains Mono", "IBM Plex Mono", monospace',
            fontLigatures: true,
            fontSize: fontSize || (isCompact ? 13 : 14),
            lineHeight: isCompact ? 21 : 22,
            tabSize: 2,
            automaticLayout: true,
            lineNumbers: 'on',
            lineNumbersMinChars: isCompact ? 3 : 4,
            glyphMargin: false,
            folding: !isCompact,
            scrollBeyondLastLine: false,
            wordWrap,
            readOnly,
            padding: { top: 12, bottom: 16 },
            scrollbar: {
              verticalScrollbarSize: 8,
              horizontalScrollbarSize: 8,
            },
            renderLineHighlight: 'line',
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            ...options,
          }}
        />
      </Suspense>
    </div>
  );
}
