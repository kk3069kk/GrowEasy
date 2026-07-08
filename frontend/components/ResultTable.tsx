'use client';

import { useMemo, useRef, useState } from 'react';
import { CRM_FIELDS, type CrmRecord } from '@/lib/types';
import { StatusBadge } from './StatusBadge';

const ROW_HEIGHT = 56; // px, updated for more spacious UI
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
  const [viewportHeight, setViewportHeight] = useState(500);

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
    <div className="overflow-hidden rounded-xl border border-hairline bg-surface-card shadow-soft mt-xl">
      <div className="flex items-center justify-between border-b border-hairline px-lg py-md bg-canvas-soft">
        <p className="text-body-strong text-ink">
          Parsed CRM records
        </p>
        <p className="text-body-sm text-muted">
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
        className="table-scroll max-h-[600px] overflow-auto"
      >
        <table className="w-full border-collapse text-body-sm">
          <thead className="sticky top-0 z-10">
            <tr>
              {CRM_FIELDS.map((field) => (
                <th
                  key={field}
                  className="whitespace-nowrap border-b border-hairline bg-canvas-soft px-lg py-sm text-left text-caption-uppercase text-muted"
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
                className="bg-surface-card transition-colors hover:bg-canvas-soft"
              >
                {CRM_FIELDS.map((field) => (
                  <td
                    key={field}
                    className="truncate border-b border-hairline px-lg py-sm text-ink max-w-[400px]"
                    title={record[field]}
                  >
                    {field === 'crm_status' ? (
                      <StatusBadge value={record[field]} />
                    ) : record[field] ? (
                      record[field]
                    ) : (
                      <span className="text-muted-soft">—</span>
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
