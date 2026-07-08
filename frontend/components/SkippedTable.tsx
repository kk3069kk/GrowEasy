import type { SkippedRecord } from '@/lib/types';

/** Collapsible-free simple list of records that were skipped during import. */
export function SkippedTable({ skipped }: { skipped: SkippedRecord[] }) {
  if (skipped.length === 0) return null;

  return (
    <div className="overflow-hidden rounded-xl border border-hairline bg-surface-card shadow-soft mt-xl">
      <div className="border-b border-hairline px-base py-sm bg-canvas-soft">
        <p className="text-body-strong text-semantic-error">
          Skipped records ({skipped.length})
        </p>
      </div>
      <div className="table-scroll max-h-[280px] overflow-auto">
        <table className="w-full border-collapse text-body-sm">
          <thead className="sticky top-0 z-10">
            <tr>
              <th className="border-b border-hairline bg-canvas-soft px-sm py-sm text-left text-caption-uppercase text-muted">
                Row
              </th>
              <th className="border-b border-hairline bg-canvas-soft px-sm py-sm text-left text-caption-uppercase text-muted">
                Reason
              </th>
            </tr>
          </thead>
          <tbody>
            {skipped.map((item) => (
              <tr key={item.row} className="bg-surface-card transition-colors hover:bg-canvas-soft">
                <td className="border-b border-hairline px-sm py-xs text-ink">
                  {item.row}
                </td>
                <td className="border-b border-hairline px-sm py-xs text-semantic-error">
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
