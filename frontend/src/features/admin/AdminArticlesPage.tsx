import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { TrustBadge } from "@/components/shared/TrustBadge";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { useI18n } from "@/i18n/i18n";
import type { AdminArticle } from "@/types/api";
import { ArticleForm } from "./ArticleForm";
import { PagedTable } from "./PagedTable";
import { VisibilityBadge } from "./VisibilityBadge";
import { adminArticlesQuery, useAdminKey } from "./queries";

export default function AdminArticlesPage() {
  const { t, pick } = useI18n();
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<AdminArticle | "new" | null>(null);
  const query = useQuery(adminArticlesQuery(useAdminKey(), page));
  if (editing) return <><PageHeader title={t.admin.articles} /><ArticleForm article={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} /></>;
  return (
    <>
      <PageHeader title={t.admin.articles} action={<Button onClick={() => setEditing("new")}>{t.admin.newArticle}</Button>} />
      <PagedTable
        query={query} caption={t.admin.articles} empty={{ icon: "book", title: t.guides.empty }} onPage={setPage}
        columns={[
          { header: t.admin.name, cell: ({ title }) => <strong>{pick(title)}</strong> },
          { header: t.admin.kind, cell: ({ kind }) => t.guides.kinds[kind].title },
          { header: t.admin.checks, cell: ({ trust }) => <TrustBadge trust={trust} /> },
          { header: t.admin.status, cell: ({ isPublished }) => <VisibilityBadge isActive={isPublished} /> },
          { header: t.admin.edit, cell: (article) => <Button variant="quiet" aria-label={`${t.admin.edit}: ${pick(article.title)}`} onClick={() => setEditing(article)}>{t.admin.edit}</Button> },
        ]}
      />
    </>
  );
}
