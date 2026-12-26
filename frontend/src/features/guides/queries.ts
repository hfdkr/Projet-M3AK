import { queryOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { PUBLIC_QUERY, keys } from "@/lib/query";
import type { Article, ArticleSummary } from "@/types/api";

export const articlesQuery = () => queryOptions({ queryKey: keys.public("articles"), queryFn: () => api.get<ArticleSummary[]>("/articles"), ...PUBLIC_QUERY });
export const articleQuery = (slug: string) =>
  queryOptions({ queryKey: keys.public("article", slug), queryFn: () => api.get<Article>(`/articles/${encodeURIComponent(slug)}`), ...PUBLIC_QUERY });
