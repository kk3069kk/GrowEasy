interface StatCardProps {
  label: string;
  value: number | string;
  tone?: 'neutral' | 'success' | 'warning' | 'brand';
}

const TONES: Record<NonNullable<StatCardProps['tone']>, string> = {
  neutral: 'text-ink',
  success: 'text-semantic-success',
  warning: 'text-muted',
  brand: 'text-ink',
};

export function StatCard({ label, value, tone = 'neutral' }: StatCardProps) {
  return (
    <div className="rounded-xl border border-hairline bg-surface-card p-lg shadow-soft">
      <p className="text-caption-uppercase text-muted">
        {label}
      </p>
      <p className={`mt-2 font-display text-display-md ${TONES[tone]}`}>{value}</p>
    </div>
  );
}
