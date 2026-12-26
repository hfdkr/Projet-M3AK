import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { TrustBadge } from "@/components/shared/TrustBadge";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { useI18n } from "@/i18n/i18n";
import type { AdminService } from "@/types/api";
import { PagedTable } from "./PagedTable";
import { ServiceForm } from "./ServiceForm";
import { VisibilityBadge } from "./VisibilityBadge";
import { adminServicesQuery, useAdminKey } from "./queries";

export default function AdminServicesPage() {
  const { t, pick } = useI18n();
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<AdminService | "new" | null>(null);
  const query = useQuery(adminServicesQuery(useAdminKey(), page));
  if (editing) {
    return (
      <>
        <PageHeader title={t.admin.services} />
        <ServiceForm service={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />
      </>
    );
  }
  return (
    <>
      <PageHeader title={t.admin.services} action={<Button onClick={() => setEditing("new")}>{t.admin.newService}</Button>} />
      <PagedTable
        query={query}
        caption={t.admin.services}
        empty={{ icon: "grid", title: t.services.none }}
        onPage={setPage}
        columns={[
          { header: t.admin.name, cell: ({ name }) => <strong>{pick(name)}</strong> },
          { header: t.admin.topic, cell: ({ category }) => pick(category.name) },
          { header: t.admin.requestCount, cell: ({ _count }) => _count.requests },
          { header: t.admin.checks, cell: ({ trust }) => <TrustBadge trust={trust} /> },
          { header: t.admin.status, cell: ({ isActive }) => <VisibilityBadge isActive={isActive} /> },
          { header: t.admin.edit, cell: (service) => <Button variant="quiet" aria-label={`${t.admin.edit}: ${pick(service.name)}`} onClick={() => setEditing(service)}>{t.admin.edit}</Button> },
        ]}
      />
    </>
  );
}
