import { ChevronDown, ChevronUp, Maximize2, Minimize2 } from 'lucide-react';
import Tabs from './Tabs';

/**
 * Expandable / collapsible mobile bottom panel for IDE tools.
 * heightState: 'collapsed' | 'half' | 'expanded'
 */
export default function BottomSheet({
  tabs = [],
  activeTab,
  onTabChange,
  heightState = 'half',
  onHeightChange,
  rightSlot,
  children,
  className = '',
}) {
  const heightClass =
    heightState === 'collapsed'
      ? 'h-[46px]'
      : heightState === 'expanded'
        ? 'h-[68%]'
        : 'h-[42%]';

  const cycleHeight = () => {
    if (heightState === 'collapsed') onHeightChange?.('half');
    else if (heightState === 'half') onHeightChange?.('expanded');
    else onHeightChange?.('collapsed');
  };

  return (
    <section
      className={`flex flex-col shrink-0 border-t border-border bg-surface transition-[height] duration-200 ease-out pb-safe ${heightClass} ${className}`}
      aria-label="Output and tools panel"
    >
      <div className="flex h-[46px] shrink-0 items-center justify-between gap-1 border-b border-border px-1.5 sm:px-2 bg-panel/70">
        <Tabs
          tabs={tabs}
          active={activeTab}
          onChange={(id) => {
            onTabChange?.(id);
            if (heightState === 'collapsed') {
              onHeightChange?.('half');
            }
          }}
          size="xs"
          className="flex-1 min-w-0"
        />

        <div className="flex shrink-0 items-center gap-0.5">
          {rightSlot}
          <button
            type="button"
            onClick={() => onHeightChange?.(heightState === 'expanded' ? 'half' : 'expanded')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-elevated hover:text-foreground transition"
            aria-label={heightState === 'expanded' ? 'Restore panel size' : 'Maximize panel'}
          >
            {heightState === 'expanded' ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={cycleHeight}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-elevated hover:text-foreground transition"
            aria-label={heightState === 'collapsed' ? 'Expand panel' : 'Collapse panel'}
          >
            {heightState === 'collapsed' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {heightState !== 'collapsed' ? (
        <div className="flex-1 min-h-0 overflow-hidden">{children}</div>
      ) : null}
    </section>
  );
}
