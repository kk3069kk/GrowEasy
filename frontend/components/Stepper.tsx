export type Step = 1 | 2 | 3 | 4;

const STEPS: { id: Step; label: string }[] = [
  { id: 1, label: 'Upload CSV' },
  { id: 2, label: 'Preview' },
  { id: 3, label: 'AI Import' },
  { id: 4, label: 'Results' },
];

export function Stepper({ current }: { current: Step }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-3">
      {STEPS.map((step, index) => {
        const done = step.id < current;
        const active = step.id === current;
        return (
          <li key={step.id} className="flex items-center gap-2">
            <span
              className={[
                'flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition',
                done
                  ? 'bg-brand-500 text-white'
                  : active
                    ? 'bg-brand-600 text-white ring-4 ring-brand-100 dark:ring-brand-900'
                    : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
              ].join(' ')}
            >
              {done ? '✓' : step.id}
            </span>
            <span
              className={[
                'text-sm font-medium',
                active
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400',
              ].join(' ')}
            >
              {step.label}
            </span>
            {index < STEPS.length - 1 && (
              <span className="mx-1 hidden h-px w-8 bg-slate-300 dark:bg-slate-700 sm:block" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
