import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { useI18n } from "@/i18n/i18n";
import { PagedTable } from "./PagedTable";
import { adminUsersQuery, useAdminKey } from "./queries";

export default function AdminUsersPage() {
  const { t, formatDate } = useI18n();
  const [page, setPage] = useState(1);
  const query = useQuery(adminUsersQuery(useAdminKey(), page));
  return (
    <>
      <PageHeader title={t.admin.users} />
      <PagedTable
        query={query}
        caption={t.admin.users}
        empty={{ icon: "user", title: t.admin.users }}
        onPage={setPage}
        columns={[
          { header: t.admin.name, cell: ({ fullName }) => <strong>{fullName}</strong> },
          { header: t.admin.email, cell: ({ email }) => <bdi>{email}</bdi> },
          { header: t.admin.role, cell: ({ role }) => t.admin.roles[role] },
          { header: t.admin.requestCount, cell: ({ _count }) => _count.requests },
          { header: t.admin.joined, cell: ({ createdAt }) => formatDate(createdAt) },
        ]}
      />
    </>
  );
}
