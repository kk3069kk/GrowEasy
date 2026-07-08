import type { CsvPreview } from '@/lib/types';

/**
 * Read-only preview of the uploaded CSV — arbitrary columns, sticky header,
 * horizontal + vertical scrolling. No AI processing happens here.
 */
export function PreviewTable({ preview }: { preview: CsvPreview }) {
  const { headers, rows, totalRows } = preview;

  return (
    <div className="overflow-hidden rounded-xl border border-hairline bg-surface-card shadow-soft">
      <div className="flex items-center justify-between border-b border-hairline px-lg py-md bg-canvas-soft">
        <p className="text-body-strong text-ink">
          Preview
        </p>
        <p className="text-body-sm text-muted">
          Showing {rows.length} of {totalRows} row{totalRows === 1 ? '' : 's'} · {headers.length} columns
        </p>
      </div>
      <div className="table-scroll max-h-[500px] overflow-auto">
        <table className="w-full border-collapse text-body-sm">
          <thead className="sticky top-0 z-10">
            <tr>
              <th className="sticky left-0 z-20 border-b border-hairline bg-canvas-soft px-lg py-sm text-left text-caption-uppercase text-muted">
                #
              </th>
              {headers.map((header) => (
                <th
                  key={header}
                  className="whitespace-nowrap border-b border-hairline bg-canvas-soft px-lg py-sm text-left text-caption-uppercase text-muted"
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
                className="bg-surface-card transition-colors hover:bg-canvas-soft"
              >
                <td className="sticky left-0 z-10 border-b border-hairline bg-inherit px-lg py-sm text-muted">
                  {index + 1}
                </td>
                {headers.map((header) => (
                  <td
                    key={header}
                    className="truncate border-b border-hairline px-lg py-sm text-ink max-w-[400px]"
                    title={row[header] ?? ''}
                  >
                    {row[header] || <span className="text-muted-soft">—</span>}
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
