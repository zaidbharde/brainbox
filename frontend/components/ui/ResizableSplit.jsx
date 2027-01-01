import { useCallback, useEffect, useRef, useState } from 'react';

export default function ResizableSplit({
  left,
  right,
  initialRatio = 0.62,
  minLeft = 0.3,
  maxLeft = 0.82,
  className = '',
}) {
  const containerRef = useRef(null);
  const [ratio, setRatio] = useState(initialRatio);
  const draggingRef = useRef(false);

  const onPointerMove = useCallback(
    (event) => {
      if (!draggingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (!rect.width) return;
      const next = (event.clientX - rect.left) / rect.width;
      setRatio(Math.max(minLeft, Math.min(maxLeft, next)));
    },
    [maxLeft, minLeft]
  );

  const stopDrag = useCallback(() => {
    draggingRef.current = false;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }, []);

  useEffect(() => {
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopDrag);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stopDrag);
    };
  }, [onPointerMove, stopDrag]);

  const startDrag = (event) => {
    event.preventDefault();
    draggingRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  return (
    <div ref={containerRef} className={`flex h-full w-full min-h-0 overflow-hidden ${className}`}>
      <div className="min-w-0 h-full overflow-hidden" style={{ width: `${ratio * 100}%` }}>
        {left}
      </div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize editor and output panes"
        tabIndex={0}
        onPointerDown={startDrag}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') setRatio((r) => Math.max(minLeft, r - 0.04));
          if (event.key === 'ArrowRight') setRatio((r) => Math.min(maxLeft, r + 0.04));
        }}
        className="group relative w-1.5 shrink-0 cursor-col-resize bg-border hover:bg-sky-400/60 transition flex items-center justify-center"
      >
        <span className="h-8 w-0.5 rounded-full bg-subtle/60 group-hover:bg-sky-300 transition" />
      </div>
      <div className="min-w-0 flex-1 h-full overflow-hidden">{right}</div>
    </div>
  );
}
