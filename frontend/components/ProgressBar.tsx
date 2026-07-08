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
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
          {!indeterminate && (
            <span className="tabular-nums text-slate-500 dark:text-slate-400">
              {Math.round(value)}%
            </span>
          )}
        </div>
      )}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        {indeterminate ? (
          <div className="h-full w-1/3 animate-[indeterminate_1.2s_ease-in-out_infinite] rounded-full bg-brand-500" />
        ) : (
          <div
            className="h-full rounded-full bg-brand-500 transition-[width] duration-300"
            style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
          />
        )}
      </div>
      <style>{`@keyframes indeterminate{0%{transform:translateX(-100%)}100%{transform:translateX(400%)}}`}</style>
    </div>
  );
}
