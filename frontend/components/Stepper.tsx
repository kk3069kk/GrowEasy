export type Step = 1 | 2 | 3 | 4;

const STEPS: { id: Step; label: string }[] = [
  { id: 1, label: 'Upload CSV' },
  { id: 2, label: 'Preview' },
  { id: 3, label: 'AI Import' },
  { id: 4, label: 'Results' },
];

export function Stepper({ current }: { current: Step }) {
  return (
    <ol className="flex flex-wrap items-center justify-center gap-x-3 gap-y-3">
      {STEPS.map((step, index) => {
        const done = step.id < current;
        const active = step.id === current;
        return (
          <li key={step.id} className="flex items-center gap-3">
            <span
              className={[
                'flex h-8 w-8 items-center justify-center rounded-full text-caption font-semibold transition',
                done
                  ? 'bg-surface-strong text-ink'
                  : active
                    ? 'bg-primary text-on-primary shadow-soft'
                    : 'border border-hairline-strong bg-transparent text-muted',
              ].join(' ')}
            >
              {done ? '✓' : step.id}
            </span>
            <span
              className={[
                'text-body-strong',
                active
                  ? 'text-ink'
                  : 'text-muted',
              ].join(' ')}
            >
              {step.label}
            </span>
            {index < STEPS.length - 1 && (
              <span className="mx-2 hidden h-[1px] w-12 bg-hairline-strong sm:block" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
