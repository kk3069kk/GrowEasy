const STATUS_STYLES: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP:
    'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  SALE_DONE: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  DID_NOT_CONNECT:
    'bg-slate-200 text-slate-600 dark:bg-slate-700/60 dark:text-slate-300',
  BAD_LEAD: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
};

const LABELS: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: 'Good Lead',
  SALE_DONE: 'Sale Done',
  DID_NOT_CONNECT: 'Did Not Connect',
  BAD_LEAD: 'Bad Lead',
};

export function StatusBadge({ value }: { value: string }) {
  if (!value) return <span className="text-slate-400">—</span>;
  const style =
    STATUS_STYLES[value] ??
    'bg-slate-200 text-slate-600 dark:bg-slate-700/60 dark:text-slate-300';
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      {LABELS[value] ?? value}
    </span>
  );
}
