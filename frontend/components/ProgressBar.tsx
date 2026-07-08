interface ProgressBarProps {
  /** 0–100; when omitted the bar shows an indeterminate animation. */
  value?: number;
  label?: string;
}

export function ProgressBar({ value, label }: ProgressBarProps) {
  const indeterminate = value == null;
  return (
    <div className="w-full">
      {label && (
        <div className="mb-2 flex items-center justify-between text-body-sm">
          <span className="font-body text-ink">{label}</span>
          {!indeterminate && (
            <span className="tabular-nums text-muted">
              {Math.round(value)}%
            </span>
          )}
        </div>
      )}
      <div className="h-1 w-full overflow-hidden rounded-pill bg-canvas-soft border border-hairline-strong">
        {indeterminate ? (
          <div className="h-full w-1/3 animate-[indeterminate_1.2s_ease-in-out_infinite] rounded-pill bg-ink" />
        ) : (
          <div
            className="h-full rounded-pill bg-ink transition-[width] duration-300"
            style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
          />
        )}
      </div>
      <style>{`@keyframes indeterminate{0%{transform:translateX(-100%) translateY(0)}100%{transform:translateX(400%) translateY(0)}}`}</style>
    </div>
  );
}
