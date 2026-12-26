import type { ReactNode } from "react";
import { LoadingRegion, Skeleton, repeat } from "./Skeleton";

export type Column<T> = { header: string; cell: (row: T) => ReactNode };

/** A table on wide screens. On phones each row becomes a block of label and value pairs. */
export function DataTable<T extends { id: string }>({ caption, columns, rows }: { caption: string; columns: Column<T>[]; rows: T[] }) {
  return (
    <div className="card overflow-hidden">
      <table className="block w-full md:table">
        <caption className="sr-only">{caption}</caption>
        <thead className="hidden bg-sunken text-small md:table-header-group">
          <tr>{columns.map(({ header }) => <th key={header} scope="col" className="px-4 py-3 text-start font-semibold">{header}</th>)}</tr>
        </thead>
        <tbody className="block md:table-row-group">
          {rows.map((row) => (
            <tr key={row.id} className="grid gap-2 border-t border-line p-4 first:border-t-0 md:table-row md:p-0">
              {columns.map(({ header, cell }) => (
                <td key={header} className="flex justify-between gap-4 md:table-cell md:px-4 md:py-3 md:align-middle">
                  <span aria-hidden="true" className="text-small text-muted md:hidden">{header}</span>
                  <span className="min-w-0 text-end break-words md:text-start">{cell(row)}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <LoadingRegion className="card divide-y divide-line">
      {repeat(rows, (index) => (
        <div key={index} className="flex items-center gap-6 p-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-5 flex-1" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </LoadingRegion>
  );
}
