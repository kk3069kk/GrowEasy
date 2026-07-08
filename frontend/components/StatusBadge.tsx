const STATUS_STYLES: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: 'bg-surface-strong text-ink',
  SALE_DONE: 'bg-surface-strong text-ink',
  DID_NOT_CONNECT: 'bg-transparent border border-hairline-strong text-muted',
  BAD_LEAD: 'bg-semantic-error/10 text-semantic-error',
};

const LABELS: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: 'Good Lead',
  SALE_DONE: 'Sale Done',
  DID_NOT_CONNECT: 'Did Not Connect',
  BAD_LEAD: 'Bad Lead',
};

export function StatusBadge({ value }: { value: string }) {
  if (!value) return <span className="text-muted-soft">—</span>;
  const style =
    STATUS_STYLES[value] ?? 'bg-surface-strong text-ink';
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-pill px-[10px] py-[4px] text-caption-uppercase ${style}`}
    >
      {LABELS[value] ?? value}
    </span>
  );
}
