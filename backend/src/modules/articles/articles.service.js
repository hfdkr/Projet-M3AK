import prisma from "../../config/database.js";
import { notFound } from "../../utils/errors.js";
import { toMeta, toSkipTake } from "../../utils/pagination.js";
import { requireProof } from "../../utils/trust.js";
import { SUMMARY as SERVICE_SUMMARY, VISIBLE } from "../services/services.service.js";

export const KINDS = Object.freeze(["GUIDE", "OPPORTUNITY", "INFORMATION"]);
const ORDER = [{ kind: "asc" }, { sortOrder: "asc" }, { slug: "asc" }];
export const ARTICLE_SUMMARY = { id: true, slug: true, kind: true, title: true, summary: true, trust: true, verifiedAt: true, serviceSlugs: true };

export const listPublished = (kind) =>
  prisma.article.findMany({ where: { isPublished: true, ...(kind && { kind }) }, orderBy: ORDER, select: ARTICLE_SUMMARY });

export async function getPublished(slug) {
  const article = await prisma.article.findFirst({
    where: { slug, isPublished: true },
    select: { ...ARTICLE_SUMMARY, body: true, sources: true, updatedAt: true },
  });
  if (!article) throw notFound("Article not found");
  const services = await prisma.service.findMany({ where: { slug: { in: article.serviceSlugs }, ...VISIBLE }, select: SERVICE_SUMMARY });
  // Keep the order chosen by the author: it is the order of the steps.
  return { ...article, services: services.toSorted((a, b) => article.serviceSlugs.indexOf(a.slug) - article.serviceSlugs.indexOf(b.slug)) };
}

export async function listAllArticles(paging) {
  const [items, total] = await prisma.$transaction([
    prisma.article.findMany({ orderBy: ORDER, ...toSkipTake(paging) }),
    prisma.article.count(),
  ]);
  return { items, meta: toMeta(paging, total) };
}

export function createArticle(data) {
  requireProof(data);
  return prisma.article.create({ data });
}

export const updateArticle = (id, patch) =>
  prisma.$transaction(async (tx) => {
    requireProof({ ...(await tx.article.findUniqueOrThrow({ where: { id } })), ...patch });
    return tx.article.update({ where: { id }, data: patch });
  });
