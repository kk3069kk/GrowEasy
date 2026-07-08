import type { SkippedRecord } from '@/lib/types';

/** Collapsible-free simple list of records that were skipped during import. */
export function SkippedTable({ skipped }: { skipped: SkippedRecord[] }) {
  if (skipped.length === 0) return null;

  return (
    <div className="overflow-hidden rounded-2xl border border-amber-200 bg-amber-50/50 shadow-sm dark:border-amber-500/20 dark:bg-amber-500/5">
      <div className="border-b border-amber-200/60 px-4 py-3 dark:border-amber-500/20">
        <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
          Skipped records ({skipped.length})
        </p>
      </div>
      <div className="table-scroll max-h-[280px] overflow-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0">
            <tr>
              <th className="border-b border-amber-200/60 bg-amber-50 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
                Row
              </th>
              <th className="border-b border-amber-200/60 bg-amber-50 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
                Reason
              </th>
            </tr>
          </thead>
          <tbody>
            {skipped.map((item) => (
              <tr key={item.row}>
                <td className="border-b border-amber-100 px-3 py-2 text-amber-800 dark:border-amber-500/10 dark:text-amber-200">
                  {item.row}
                </td>
                <td className="border-b border-amber-100 px-3 py-2 text-amber-700 dark:border-amber-500/10 dark:text-amber-200/80">
                  {item.reason}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
