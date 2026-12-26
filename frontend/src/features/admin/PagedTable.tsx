import type { UseQueryResult } from "@tanstack/react-query";
import { DataTable, TableSkeleton, type Column } from "@/components/ui/DataTable";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import type { IconName } from "@/components/ui/Icon";
import { Pagination } from "@/components/ui/Pagination";
import type { Page } from "@/types/api";

type Props<T> = {
  query: UseQueryResult<Page<T>>;
  caption: string;
  columns: Column<T>[];
  empty: { icon: IconName; title: string };
  onPage: (page: number) => void;
};

/** The four states of every admin list: loading, failed, empty, filled. */
export function PagedTable<T extends { id: string }>({ query: { data, error, refetch }, caption, columns, empty, onPage }: Props<T>) {
  if (!data) return error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <TableSkeleton />;
  if (data.items.length === 0) return <EmptyState {...empty} />;
  return (
    <>
      <DataTable caption={caption} columns={columns} rows={data.items} />
      <Pagination meta={data.meta} onPage={onPage} />
    </>
  );
}
