interface StatCardProps {
  label: string;
  value: number | string;
  tone?: 'neutral' | 'success' | 'warning' | 'brand';
}

const TONES: Record<NonNullable<StatCardProps['tone']>, string> = {
  neutral: 'text-slate-900 dark:text-white',
  success: 'text-emerald-600 dark:text-emerald-400',
  warning: 'text-amber-600 dark:text-amber-400',
  brand: 'text-brand-600 dark:text-brand-500',
};

export function StatCard({ label, value, tone = 'neutral' }: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className={`mt-1 text-2xl font-bold ${TONES[tone]}`}>{value}</p>
    </div>
  );
}
