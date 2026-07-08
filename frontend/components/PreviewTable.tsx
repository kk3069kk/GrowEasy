import type { CsvPreview } from '@/lib/types';

/**
 * Read-only preview of the uploaded CSV — arbitrary columns, sticky header,
 * horizontal + vertical scrolling. No AI processing happens here.
 */
export function PreviewTable({ preview }: { preview: CsvPreview }) {
  const { headers, rows, totalRows } = preview;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Preview
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Showing {rows.length} of {totalRows} row{totalRows === 1 ? '' : 's'} · {headers.length} columns
        </p>
      </div>
      <div className="table-scroll max-h-[420px] overflow-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10">
            <tr>
              <th className="sticky left-0 z-20 border-b border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                #
              </th>
              {headers.map((header) => (
                <th
                  key={header}
                  className="whitespace-nowrap border-b border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr
                key={index}
                className="odd:bg-white even:bg-slate-50/60 dark:odd:bg-slate-900 dark:even:bg-slate-800/40"
              >
                <td className="sticky left-0 z-10 border-b border-slate-100 bg-inherit px-3 py-2 text-slate-400 dark:border-slate-800">
                  {index + 1}
                </td>
                {headers.map((header) => (
                  <td
                    key={header}
                    className="max-w-xs truncate border-b border-slate-100 px-3 py-2 text-slate-700 dark:border-slate-800 dark:text-slate-200"
                    title={row[header] ?? ''}
                  >
                    {row[header] || <span className="text-slate-300 dark:text-slate-600">—</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
