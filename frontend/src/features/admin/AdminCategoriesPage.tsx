import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { DataTable, TableSkeleton } from "@/components/ui/DataTable";
import { ErrorState } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/PageHeader";
import { useI18n } from "@/i18n/i18n";
import type { AdminCategory } from "@/types/api";
import { CategoryForm } from "./CategoryForm";
import { VisibilityBadge } from "./VisibilityBadge";
import { adminCategoriesQuery, useAdminKey } from "./queries";

export default function AdminCategoriesPage() {
  const { t, pick } = useI18n();
  const [editing, setEditing] = useState<AdminCategory | "new" | null>(null);
  const { data, error, refetch } = useQuery(adminCategoriesQuery(useAdminKey()));
  if (editing) {
    return (
      <>
        <PageHeader title={t.admin.categories} />
        <CategoryForm category={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />
      </>
    );
  }
  return (
    <>
      <PageHeader title={t.admin.categories} action={<Button onClick={() => setEditing("new")}>{t.admin.newCategory}</Button>} />
      {!data && (error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <TableSkeleton />)}
      {data && (
        <DataTable
          caption={t.admin.categories}
          rows={data}
          columns={[
            { header: t.admin.name, cell: ({ name }) => <strong>{pick(name)}</strong> },
            { header: t.admin.serviceCount, cell: ({ _count }) => _count.services },
            { header: t.admin.status, cell: ({ isActive }) => <VisibilityBadge isActive={isActive} /> },
            { header: t.admin.edit, cell: (category) => <Button variant="quiet" aria-label={`${t.admin.edit}: ${pick(category.name)}`} onClick={() => setEditing(category)}>{t.admin.edit}</Button> },
          ]}
        />
      )}
    </>
  );
}
