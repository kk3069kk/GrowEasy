'use client';

import { useMemo, useRef, useState } from 'react';
import { CRM_FIELDS, type CrmRecord } from '@/lib/types';
import { StatusBadge } from './StatusBadge';

const ROW_HEIGHT = 44; // px, must match the rendered row height
const OVERSCAN = 6;
const VIRTUALIZE_THRESHOLD = 100;

/**
 * CRM results table.
 *
 * For large result sets (> 100 rows) it virtualizes rendering — only the rows in
 * (and near) the viewport are mounted — so thousands of leads stay smooth.
 */
export function ResultTable({ records }: { records: CrmRecord[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(420);

  const virtualize = records.length > VIRTUALIZE_THRESHOLD;

  const { startIndex, endIndex, topPad, bottomPad } = useMemo(() => {
    if (!virtualize) {
      return { startIndex: 0, endIndex: records.length, topPad: 0, bottomPad: 0 };
    }
    const start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
    const visibleCount = Math.ceil(viewportHeight / ROW_HEIGHT) + OVERSCAN * 2;
    const end = Math.min(records.length, start + visibleCount);
    return {
      startIndex: start,
      endIndex: end,
      topPad: start * ROW_HEIGHT,
      bottomPad: (records.length - end) * ROW_HEIGHT,
    };
  }, [virtualize, scrollTop, viewportHeight, records.length]);

  const visibleRows = records.slice(startIndex, endIndex);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Parsed CRM records
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {records.length} record{records.length === 1 ? '' : 's'}
          {virtualize && ' · virtualized'}
        </p>
      </div>
      <div
        ref={scrollRef}
        onScroll={(e) => {
          setScrollTop(e.currentTarget.scrollTop);
          setViewportHeight(e.currentTarget.clientHeight);
        }}
        className="table-scroll max-h-[480px] overflow-auto"
      >
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10">
            <tr>
              {CRM_FIELDS.map((field) => (
                <th
                  key={field}
                  className="whitespace-nowrap border-b border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                >
                  {field}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {topPad > 0 && (
              <tr style={{ height: topPad }}>
                <td colSpan={CRM_FIELDS.length} />
              </tr>
            )}
            {visibleRows.map((record, index) => (
              <tr
                key={startIndex + index}
                style={{ height: ROW_HEIGHT }}
                className="odd:bg-white even:bg-slate-50/60 dark:odd:bg-slate-900 dark:even:bg-slate-800/40"
              >
                {CRM_FIELDS.map((field) => (
                  <td
                    key={field}
                    className="max-w-[220px] truncate border-b border-slate-100 px-3 py-2 text-slate-700 dark:border-slate-800 dark:text-slate-200"
                    title={record[field]}
                  >
                    {field === 'crm_status' ? (
                      <StatusBadge value={record[field]} />
                    ) : record[field] ? (
                      record[field]
                    ) : (
                      <span className="text-slate-300 dark:text-slate-600">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {bottomPad > 0 && (
              <tr style={{ height: bottomPad }}>
                <td colSpan={CRM_FIELDS.length} />
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
